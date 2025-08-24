"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { Star, TrendingUp } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/components/auth-provider"
import type { RecommendationResult } from "@/lib/recommendation-engine"

interface RecommendationSectionProps {
  title?: string
  description?: string
  type?: "personalized" | "product" | "similar"
  productId?: string
  limit?: number
  showReason?: boolean
}

export function RecommendationSection({
  title = "Recommended for You",
  description = "Based on your browsing history",
  type = "personalized",
  productId,
  limit = 6,
  showReason = true,
}: RecommendationSectionProps) {
  const [recommendations, setRecommendations] = useState<RecommendationResult[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  useEffect(() => {
    fetchRecommendations()
  }, [user, productId, type])

  const fetchRecommendations = async () => {
    try {
      setLoading(true)

      const params = new URLSearchParams({
        type,
        limit: limit.toString(),
      })

      if (user?.id) {
        params.append("user_id", user.id)
      }

      if (productId) {
        params.append("product_id", productId)
      }

      const response = await fetch(`/api/recommendations?${params}`)
      const data = await response.json()

      if (data.success) {
        setRecommendations(data.recommendations)
      }
    } catch (error) {
      console.error("[v0] Fetch recommendations error:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {Array.from({ length: limit }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-square bg-gray-200 rounded-lg mb-2"></div>
                <div className="h-4 bg-gray-200 rounded mb-1"></div>
                <div className="h-3 bg-gray-200 rounded w-2/3"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (recommendations.length === 0) {
    return null
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              {title}
            </CardTitle>
            {description && <p className="text-sm text-gray-600 mt-1">{description}</p>}
          </div>
          <Button variant="outline" size="sm" onClick={fetchRecommendations}>
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {recommendations.map((product) => (
            <Link key={product.id} href={`/product/${product.id}`}>
              <div className="group border rounded-lg p-3 hover:shadow-md transition-all duration-200 hover:scale-105">
                <div className="relative aspect-square mb-2 overflow-hidden rounded">
                  <Image
                    src={product.image || "/placeholder.svg"}
                    alt={product.name}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-200"
                  />
                  {product.score > 0.8 && (
                    <Badge className="absolute top-1 left-1 bg-green-500 text-xs">Top Pick</Badge>
                  )}
                </div>

                <h3 className="font-medium text-sm line-clamp-2 mb-1 group-hover:text-blue-600">{product.name}</h3>

                <div className="flex items-center gap-1 mb-1">
                  <div className="flex">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3 w-3 ${
                          i < Math.floor(product.rating) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-gray-600">({product.rating})</span>
                </div>

                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-sm text-green-600">${product.price}</span>
                  <Badge variant="secondary" className="text-xs">
                    {product.category}
                  </Badge>
                </div>

                {showReason && <p className="text-xs text-gray-500 italic line-clamp-1">{product.reason}</p>}
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

export default RecommendationSection
