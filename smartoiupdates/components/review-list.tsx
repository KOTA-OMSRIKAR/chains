"use client"

import { useState } from "react"
import { Star, ThumbsUp, Shield, Edit, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/components/auth-provider"
import { useToast } from "@/hooks/use-toast"

interface Review {
  id: string
  rating: number
  title?: string
  comment: string
  created_at: string
  is_verified_purchase: boolean
  helpful_count: number
  user: {
    name: string
  }
}

interface ReviewListProps {
  reviews: Review[]
  onReviewUpdated: () => void
}

export function ReviewList({ reviews, onReviewUpdated }: ReviewListProps) {
  const [helpfulClicks, setHelpfulClicks] = useState<Set<string>>(new Set())
  const { user } = useAuth()
  const { toast } = useToast()

  const handleHelpful = async (reviewId: string) => {
    if (helpfulClicks.has(reviewId)) return

    try {
      const response = await fetch("/api/reviews/helpful", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ reviewId }),
      })

      const result = await response.json()

      if (result.success) {
        setHelpfulClicks((prev) => new Set(prev).add(reviewId))
        toast({ title: "Thank you!", description: "Your feedback has been recorded" })
        onReviewUpdated()
      }
    } catch (error) {
      console.error("Mark helpful error:", error)
    }
  }

  const handleDelete = async (reviewId: string) => {
    if (!confirm("Are you sure you want to delete this review?")) return

    try {
      const response = await fetch(`/api/reviews/${reviewId}`, {
        method: "DELETE",
      })

      const result = await response.json()

      if (result.success) {
        toast({ title: "Review deleted", description: "Your review has been removed" })
        onReviewUpdated()
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to delete review",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Delete review error:", error)
      toast({
        title: "Error",
        description: "Failed to delete review",
        variant: "destructive",
      })
    }
  }

  if (reviews.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 mb-4">
          <Star className="h-16 w-16 mx-auto" />
        </div>
        <p className="text-gray-500 text-lg">No reviews yet</p>
        <p className="text-gray-400 text-sm mt-2">Be the first to review this product!</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {reviews.map((review) => (
        <div key={review.id} className="border-b pb-6 last:border-b-0">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                <span className="font-medium">{review.user.name}</span>
                {review.is_verified_purchase && (
                  <Badge variant="secondary" className="text-xs flex items-center gap-1">
                    <Shield className="h-3 w-3" />
                    Verified Purchase
                  </Badge>
                )}
              </div>
              <div className="flex">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${i < review.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
                  />
                ))}
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">{new Date(review.created_at).toLocaleDateString()}</span>
              {user && user.id === review.user.id && (
                <div className="flex space-x-1">
                  <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDelete(review.id)}
                    className="h-8 w-8 p-0 text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              )}
            </div>
          </div>

          {review.title && <h4 className="font-medium text-gray-900 mb-2">{review.title}</h4>}

          <p className="text-gray-700 mb-3">{review.comment}</p>

          <div className="flex items-center justify-between">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => handleHelpful(review.id)}
              disabled={helpfulClicks.has(review.id)}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              <ThumbsUp className="h-4 w-4 mr-1" />
              Helpful ({review.helpful_count})
            </Button>
          </div>
        </div>
      ))}
    </div>
  )
}
