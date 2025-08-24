"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import { useAuth } from "@/components/auth-provider"
import { CartSyncService, type CartItem } from "@/lib/cart-sync-service"

interface CartContextType {
  items: CartItem[]
  totalItems: number
  totalPrice: number
  loading: boolean
  addItem: (productId: string, quantity: number) => Promise<void>
  updateQuantity: (productId: string, quantity: number) => Promise<void>
  removeItem: (productId: string) => Promise<void>
  clearCart: () => Promise<void>
  refreshCart: () => Promise<void>
  syncCart: () => Promise<void>
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [totalItems, setTotalItems] = useState(0)
  const [totalPrice, setTotalPrice] = useState(0)
  const [loading, setLoading] = useState(false)
  const { user } = useAuth()
  const cartSync = CartSyncService.getInstance()

  useEffect(() => {
    if (user) {
      initializeCart()
    } else {
      setItems([])
      setTotalItems(0)
      setTotalPrice(0)
    }
  }, [user])

  const initializeCart = async () => {
    if (!user) return

    setLoading(true)
    try {
      // Sync localStorage cart with database on login
      const syncResult = await cartSync.syncCartOnLogin(user.id)

      if (syncResult.success && syncResult.data) {
        updateCartState(syncResult.data)
      } else {
        // Fallback to fetching from database
        await fetchCartItems()
      }
    } catch (error) {
      console.error("Cart initialization error:", error)
      // Fallback to localStorage
      const localCart = cartSync.restoreFromLocalStorage(user.id)
      updateCartState(localCart)
    } finally {
      setLoading(false)
    }
  }

  const fetchCartItems = async () => {
    if (!user) return

    setLoading(true)
    try {
      const response = await fetch("/api/cart", {
        credentials: "include",
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          updateCartState(data.cartItems || [])
          // Backup to localStorage
          cartSync.backupToLocalStorage(user.id, data.cartItems || [])
        }
      } else {
        // Fallback to localStorage
        const localCart = cartSync.restoreFromLocalStorage(user.id)
        updateCartState(localCart)
      }
    } catch (error) {
      console.warn("Error fetching cart items, using localStorage:", error)
      const localCart = cartSync.restoreFromLocalStorage(user.id)
      updateCartState(localCart)
    } finally {
      setLoading(false)
    }
  }

  const updateCartState = (cartItems: CartItem[]) => {
    setItems(cartItems)
    setTotalItems(cartItems.reduce((sum, item) => sum + item.quantity, 0))
    setTotalPrice(cartItems.reduce((sum, item) => sum + (item.total_price || item.price * item.quantity || 0), 0))
  }

  const addItem = async (productId: string, quantity: number) => {
    if (!user) throw new Error("User not authenticated")

    setLoading(true)
    try {
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ productId, quantity }),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        await fetchCartItems() // Refresh cart data
      } else {
        throw new Error(data.error || "Failed to add item to cart")
      }
    } catch (error) {
      console.warn("API error, using localStorage fallback:", error)
      const existingItemIndex = items.findIndex((item) => item.product_id === productId)
      let newItems: CartItem[]

      if (existingItemIndex >= 0) {
        newItems = [...items]
        newItems[existingItemIndex].quantity += quantity
      } else {
        const newItem: CartItem = {
          id: `local_${Date.now()}_${Math.random()}`,
          product_id: productId,
          quantity,
        }
        newItems = [...items, newItem]
      }

      updateCartState(newItems)
      cartSync.backupToLocalStorage(user.id, newItems)

      // Try to sync to database in background
      setTimeout(() => {
        cartSync.syncToDatabase(user.id, newItems).catch(console.error)
      }, 1000)

      throw error
    } finally {
      setLoading(false)
    }
  }

  const updateQuantity = async (productId: string, quantity: number) => {
    if (!user) throw new Error("User not authenticated")

    setLoading(true)
    try {
      const response = await fetch("/api/cart", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ productId, quantity }),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        await fetchCartItems() // Refresh cart data
      } else {
        throw new Error(data.error || "Failed to update cart")
      }
    } catch (error) {
      console.warn("API error, using localStorage fallback:", error)
      const newItems =
        quantity > 0
          ? items.map((item) => (item.product_id === productId ? { ...item, quantity } : item))
          : items.filter((item) => item.product_id !== productId)

      updateCartState(newItems)
      cartSync.backupToLocalStorage(user.id, newItems)

      // Try to sync to database in background
      setTimeout(() => {
        cartSync.syncToDatabase(user.id, newItems).catch(console.error)
      }, 1000)

      throw error
    } finally {
      setLoading(false)
    }
  }

  const removeItem = async (productId: string) => {
    if (!user) throw new Error("User not authenticated")

    setLoading(true)
    try {
      const response = await fetch(`/api/cart/${productId}`, {
        method: "DELETE",
        credentials: "include",
      })

      const data = await response.json()

      if (response.ok && data.success) {
        await fetchCartItems() // Refresh cart data
      } else {
        throw new Error(data.error || "Failed to remove item from cart")
      }
    } catch (error) {
      console.warn("API error, using localStorage fallback:", error)
      const newItems = items.filter((item) => item.product_id !== productId)
      updateCartState(newItems)
      cartSync.backupToLocalStorage(user.id, newItems)

      // Try to sync to database in background
      setTimeout(() => {
        cartSync.syncToDatabase(user.id, newItems).catch(console.error)
      }, 1000)

      throw error
    } finally {
      setLoading(false)
    }
  }

  const clearCart = async () => {
    if (!user) throw new Error("User not authenticated")

    setLoading(true)
    try {
      const response = await fetch("/api/cart", {
        method: "DELETE",
        credentials: "include",
      })

      const data = await response.json()

      if (response.ok && data.success) {
        updateCartState([])
        localStorage.removeItem(`cart_${user.id}`)
        localStorage.removeItem(`cart_backup_${user.id}`)
      } else {
        throw new Error(data.error || "Failed to clear cart")
      }
    } catch (error) {
      console.warn("API error, using localStorage fallback:", error)
      updateCartState([])
      localStorage.removeItem(`cart_${user.id}`)
      localStorage.removeItem(`cart_backup_${user.id}`)

      // Try to sync to database in background
      setTimeout(() => {
        cartSync.syncToDatabase(user.id, []).catch(console.error)
      }, 1000)

      throw error
    } finally {
      setLoading(false)
    }
  }

  const refreshCart = async () => {
    await fetchCartItems()
  }

  const syncCart = async () => {
    if (!user) return

    setLoading(true)
    try {
      const syncResult = await cartSync.syncCartOnLogin(user.id)
      if (syncResult.success && syncResult.data) {
        updateCartState(syncResult.data)
      }
    } catch (error) {
      console.error("Manual cart sync error:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        totalPrice,
        loading,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        refreshCart,
        syncCart,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return context
}
