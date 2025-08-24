"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import { useAuth } from "@/components/auth-provider"

interface WishlistItem {
  id: string
  product_id: string
  name?: string
  price?: number
  images?: string[]
}

interface WishlistContextType {
  items: WishlistItem[]
  loading: boolean
  addItem: (productId: string) => Promise<void>
  removeItem: (productId: string) => Promise<void>
  isInWishlist: (productId: string) => boolean
  refreshWishlist: () => Promise<void>
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined)

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>([])
  const [loading, setLoading] = useState(false)
  const { user } = useAuth()

  useEffect(() => {
    if (user) {
      fetchWishlistItems()
    } else {
      setItems([])
    }
  }, [user])

  const fetchWishlistItems = async () => {
    if (!user) return

    setLoading(true)
    try {
      const response = await fetch("/api/wishlist", {
        credentials: "include",
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setItems(data.wishlistItems || [])
        }
      } else {
        // Fallback to localStorage for offline functionality
        const savedWishlist = localStorage.getItem(`wishlist_${user.id}`)
        if (savedWishlist) {
          setItems(JSON.parse(savedWishlist))
        }
      }
    } catch (error) {
      console.warn("Error fetching wishlist items, using localStorage:", error)
      // Fallback to localStorage
      const savedWishlist = localStorage.getItem(`wishlist_${user.id}`)
      if (savedWishlist) {
        setItems(JSON.parse(savedWishlist))
      }
    } finally {
      setLoading(false)
    }
  }

  const saveToLocalStorage = (wishlistItems: WishlistItem[]) => {
    if (user) {
      localStorage.setItem(`wishlist_${user.id}`, JSON.stringify(wishlistItems))
    }
  }

  const addItem = async (productId: string) => {
    if (!user) throw new Error("User not authenticated")

    // Check if item already exists
    if (items.some((item) => item.product_id === productId)) {
      throw new Error("Item already in wishlist")
    }

    setLoading(true)
    try {
      const response = await fetch("/api/wishlist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ productId }),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        await fetchWishlistItems() // Refresh wishlist data
      } else {
        throw new Error(data.error || "Failed to add item to wishlist")
      }
    } catch (error) {
      console.warn("API error, using localStorage fallback:", error)
      // Fallback to localStorage
      const newItem: WishlistItem = {
        id: `local_${Date.now()}_${Math.random()}`,
        product_id: productId,
      }
      const newItems = [...items, newItem]
      setItems(newItems)
      saveToLocalStorage(newItems)
      throw error
    } finally {
      setLoading(false)
    }
  }

  const removeItem = async (productId: string) => {
    if (!user) throw new Error("User not authenticated")

    setLoading(true)
    try {
      const response = await fetch(`/api/wishlist/${productId}`, {
        method: "DELETE",
        credentials: "include",
      })

      const data = await response.json()

      if (response.ok && data.success) {
        await fetchWishlistItems() // Refresh wishlist data
      } else {
        throw new Error(data.error || "Failed to remove item from wishlist")
      }
    } catch (error) {
      console.warn("API error, using localStorage fallback:", error)
      // Fallback to localStorage
      const newItems = items.filter((item) => item.product_id !== productId)
      setItems(newItems)
      saveToLocalStorage(newItems)
      throw error
    } finally {
      setLoading(false)
    }
  }

  const isInWishlist = (productId: string) => {
    return items.some((item) => item.product_id === productId)
  }

  const refreshWishlist = async () => {
    await fetchWishlistItems()
  }

  return (
    <WishlistContext.Provider value={{ items, loading, addItem, removeItem, isInWishlist, refreshWishlist }}>
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  const context = useContext(WishlistContext)
  if (context === undefined) {
    throw new Error("useWishlist must be used within a WishlistProvider")
  }
  return context
}
