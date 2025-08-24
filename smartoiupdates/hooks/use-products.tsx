"use client"

import { useState, useCallback } from "react"

interface Product {
  id: string
  name: string
  slug: string
  description: string
  short_description: string
  price: number
  compare_price?: number
  images: string[]
  specifications: Record<string, any>
  tags: string[]
  category_id?: number
  seller_id: string
  shop_name?: string
  avg_rating?: number
  review_count?: number
  stock_quantity: number
  is_featured: boolean
  is_active: boolean
  created_at: string
  updated_at: string
}

interface ProductFilters {
  category_id?: string
  seller_id?: string
  search?: string
  min_price?: number
  max_price?: number
  limit?: number
  sort?: "price_low" | "price_high" | "rating" | "newest"
  min_rating?: number
}

interface UseProductsReturn {
  products: Product[]
  loading: boolean
  error: string | null
  fetchProducts: (filters?: ProductFilters) => Promise<void>
  searchProducts: (searchParams: ProductFilters) => Promise<void>
  getProduct: (id: string) => Promise<Product | null>
  createProduct: (productData: any) => Promise<{ success: boolean; product?: Product; error?: string }>
  updateProduct: (id: string, updateData: any) => Promise<{ success: boolean; error?: string }>
  deleteProduct: (id: string) => Promise<{ success: boolean; error?: string }>
}

export function useProducts(): UseProductsReturn {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchProducts = useCallback(async (filters: ProductFilters = {}) => {
    setLoading(true)
    setError(null)

    try {
      const searchParams = new URLSearchParams()

      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, value.toString())
        }
      })

      const response = await fetch(`/api/products?${searchParams.toString()}`)
      const data = await response.json()

      if (response.ok && data.success) {
        setProducts(data.products || [])
      } else {
        setError(data.error || "Failed to fetch products")
      }
    } catch (err) {
      setError("Network error occurred")
      console.error("Fetch products error:", err)
    } finally {
      setLoading(false)
    }
  }, [])

  const searchProducts = useCallback(async (searchParams: ProductFilters) => {
    setLoading(true)
    setError(null)

    try {
      const params = new URLSearchParams()

      Object.entries(searchParams).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString())
        }
      })

      const response = await fetch(`/api/search-products?${params.toString()}`)
      const data = await response.json()

      if (response.ok && data.success) {
        setProducts(data.products || [])
      } else {
        setError(data.error || "Failed to search products")
      }
    } catch (err) {
      setError("Network error occurred")
      console.error("Search products error:", err)
    } finally {
      setLoading(false)
    }
  }, [])

  const getProduct = useCallback(async (id: string): Promise<Product | null> => {
    try {
      const response = await fetch(`/api/products/${id}`)
      const data = await response.json()

      if (response.ok && data.success) {
        return data.product
      } else {
        setError(data.error || "Product not found")
        return null
      }
    } catch (err) {
      setError("Network error occurred")
      console.error("Get product error:", err)
      return null
    }
  }, [])

  const createProduct = useCallback(async (productData: any) => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(productData),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        return { success: true, product: data.product }
      } else {
        setError(data.error || "Failed to create product")
        return { success: false, error: data.error }
      }
    } catch (err) {
      const errorMsg = "Network error occurred"
      setError(errorMsg)
      console.error("Create product error:", err)
      return { success: false, error: errorMsg }
    } finally {
      setLoading(false)
    }
  }, [])

  const updateProduct = useCallback(async (id: string, updateData: any) => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/products/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(updateData),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        return { success: true }
      } else {
        setError(data.error || "Failed to update product")
        return { success: false, error: data.error }
      }
    } catch (err) {
      const errorMsg = "Network error occurred"
      setError(errorMsg)
      console.error("Update product error:", err)
      return { success: false, error: errorMsg }
    } finally {
      setLoading(false)
    }
  }, [])

  const deleteProduct = useCallback(async (id: string) => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/products/${id}`, {
        method: "DELETE",
        credentials: "include",
      })

      const data = await response.json()

      if (response.ok && data.success) {
        return { success: true }
      } else {
        setError(data.error || "Failed to delete product")
        return { success: false, error: data.error }
      }
    } catch (err) {
      const errorMsg = "Network error occurred"
      setError(errorMsg)
      console.error("Delete product error:", err)
      return { success: false, error: errorMsg }
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    products,
    loading,
    error,
    fetchProducts,
    searchProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct,
  }
}
