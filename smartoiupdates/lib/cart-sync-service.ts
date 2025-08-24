// Remove the DatabaseService import and make this a client-side only service
export interface CartItem {
  id: string
  product_id: string
  quantity: number
  name?: string
  price?: number
  images?: string[]
  total_price?: number
}

export class CartSyncService {
  private static instance: CartSyncService

  private constructor() {}

  static getInstance(): CartSyncService {
    if (!CartSyncService.instance) {
      CartSyncService.instance = new CartSyncService()
    }
    return CartSyncService.instance
  }

  async syncCartOnLogin(userId: string): Promise<{ success: boolean; data?: CartItem[]; error?: string }> {
    try {
      // Get localStorage cart
      const localCartData = localStorage.getItem(`cart_${userId}`)
      const localCart: CartItem[] = localCartData ? JSON.parse(localCartData) : []

      // Get database cart via API call instead of direct import
      const response = await fetch('/api/cart', {
        credentials: 'include'
      })
      
      if (!response.ok) {
        return { success: false, error: 'Failed to fetch cart from database' }
      }

      const dbCartResult = await response.json()
      if (!dbCartResult.success) {
        return { success: false, error: dbCartResult.error }
      }

      const dbCart: CartItem[] = dbCartResult.cartItems || []

      // Merge carts - database takes precedence, but add unique localStorage items
      const mergedCart = [...dbCart]

      for (const localItem of localCart) {
        const existingDbItem = dbCart.find((dbItem) => dbItem.product_id === localItem.product_id)

        if (!existingDbItem) {
          // Add localStorage item to database via API
          const addResponse = await fetch('/api/cart', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ 
              productId: localItem.product_id, 
              quantity: localItem.quantity 
            })
          })
          
          if (addResponse.ok) {
            const addResult = await addResponse.json()
            if (addResult.success) {
              mergedCart.push({
                ...localItem,
                id: addResult.data?.id || localItem.id,
              })
            }
          }
        } else {
          // Update quantity to the higher value
          const maxQuantity = Math.max(existingDbItem.quantity, localItem.quantity)
          if (maxQuantity > existingDbItem.quantity) {
            await this.updateCartItemQuantity(userId, localItem.product_id, maxQuantity)
            existingDbItem.quantity = maxQuantity
          }
        }
      }

      // Update localStorage with merged cart
      localStorage.setItem(`cart_${userId}`, JSON.stringify(mergedCart))

      return { success: true, data: mergedCart }
    } catch (error) {
      console.error("Cart sync error:", error)
      return { success: false, error: "Failed to sync cart" }
    }
  }

  async syncToDatabase(userId: string, cartItems: CartItem[]): Promise<{ success: boolean; error?: string }> {
    try {
      // Clear existing cart in database via API
      const clearResponse = await fetch('/api/cart', {
        method: 'DELETE',
        credentials: 'include'
      })
      
      if (!clearResponse.ok) {
        return { success: false, error: 'Failed to clear cart' }
      }

      // Add all current items to database via API
      for (const item of cartItems) {
        const addResponse = await fetch('/api/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ 
            productId: item.product_id, 
            quantity: item.quantity 
          })
        })
        
        if (!addResponse.ok) {
          console.warn(`Failed to add item ${item.product_id} to cart`)
        }
      }

      return { success: true }
    } catch (error) {
      console.error("Sync to database error:", error)
      return { success: false, error: "Failed to sync to database" }
    }
  }

  async updateCartItemQuantity(
    userId: string,
    productId: string,
    quantity: number,
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch('/api/cart', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ productId, quantity })
      })
      
      if (!response.ok) {
        return { success: false, error: 'Failed to update cart' }
      }
      
      const result = await response.json()
      return { success: result.success, error: result.error }
    } catch (error) {
      console.error("Update cart quantity error:", error)
      return { success: false, error: "Failed to update quantity" }
    }
  }

  async getCartSummary(userId: string): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const response = await fetch('/api/cart', {
        credentials: 'include'
      })
      
      if (!response.ok) {
        return { success: false, error: 'Failed to fetch cart' }
      }
      
      const cartResult = await response.json()
      if (!cartResult.success) {
        return { success: false, error: cartResult.error }
      }

      const items = cartResult.cartItems || []
      const totalItems = items.reduce((sum: number, item: any) => sum + item.quantity, 0)
      const totalPrice = items.reduce((sum: number, item: any) => sum + (item.total_price || 0), 0)

      return {
        success: true,
        data: {
          items,
          totalItems,
          totalPrice,
          itemCount: items.length,
        },
      }
    } catch (error) {
      console.error("Get cart summary error:", error)
      return { success: false, error: "Failed to get cart summary" }
    }
  }

  backupToLocalStorage(userId: string, cartItems: CartItem[]): void {
    try {
      localStorage.setItem(`cart_${userId}`, JSON.stringify(cartItems))
      localStorage.setItem(
        `cart_backup_${userId}`,
        JSON.stringify({
          items: cartItems,
          timestamp: new Date().toISOString(),
        }),
      )
    } catch (error) {
      console.error("Backup to localStorage error:", error)
    }
  }

  restoreFromLocalStorage(userId: string): CartItem[] {
    try {
      const backupData = localStorage.getItem(`cart_backup_${userId}`)
      if (backupData) {
        const backup = JSON.parse(backupData)
        return backup.items || []
      }

      const cartData = localStorage.getItem(`cart_${userId}`)
      return cartData ? JSON.parse(cartData) : []
    } catch (error) {
      console.error("Restore from localStorage error:", error)
      return []
    }
  }
}
