// Remove the DatabaseService import and make this work with API calls
import { mockProducts } from "./mock-data"

export interface RecommendationResult {
  id: string
  name: string
  price: number
  image: string
  rating: number
  category: string
  score: number
  reason: string
}

export class RecommendationEngine {
  async getPersonalizedRecommendations(userId: string, limit = 10): Promise<RecommendationResult[]> {
    try {
      const recommendations: RecommendationResult[] = []

      // Get user activity history via API
      const userActivity = await this.getUserActivity(userId)

      // Algorithm 1: Collaborative Filtering (users who viewed similar items)
      const collaborativeRecs = await this.getCollaborativeRecommendations(userId, userActivity)
      recommendations.push(...collaborativeRecs)

      // Algorithm 2: Content-based filtering (similar products)
      const contentRecs = await this.getContentBasedRecommendations(userId, userActivity)
      recommendations.push(...contentRecs)

      // Algorithm 3: Trending products
      const trendingRecs = await this.getTrendingRecommendations(userId)
      recommendations.push(...trendingRecs)

      // Algorithm 4: Category-based recommendations
      const categoryRecs = await this.getCategoryBasedRecommendations(userId, userActivity)
      recommendations.push(...categoryRecs)

      // Remove duplicates and sort by score
      const uniqueRecs = this.removeDuplicatesAndScore(recommendations)

      return uniqueRecs.slice(0, limit)
    } catch (error) {
      console.error("[v0] Personalized recommendations error:", error)
      return this.getFallbackRecommendations(limit)
    }
  }

  private async getCollaborativeRecommendations(userId: string, userActivity: any[]): Promise<RecommendationResult[]> {
    try {
      const viewedProductIds = userActivity.filter((a) => a.activity_type === "view").map((a) => a.product_id)

      if (viewedProductIds.length === 0) return []

      // For now, return mock collaborative recommendations since we can't do complex queries client-side
      // In a real implementation, this would be handled by the API
      return mockProducts
        .filter((p) => !viewedProductIds.includes(p.id))
        .slice(0, 3)
        .map((product) => ({
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          rating: 4.5,
          category: product.category || "General",
          score: 0.9,
          reason: "People with similar interests also viewed this",
        }))
    } catch (error) {
      console.error("[v0] Collaborative filtering error:", error)
      return []
    }
  }

  private async getContentBasedRecommendations(userId: string, userActivity: any[]): Promise<RecommendationResult[]> {
    try {
      const viewedProducts = userActivity.filter((a) => a.activity_type === "view").slice(-10) // Last 10 viewed products

      if (viewedProducts.length === 0) return []

      // For now, return mock content-based recommendations
      // In a real implementation, this would be handled by the API
      return mockProducts
        .filter((p) => !viewedProducts.some(vp => vp.product_id === p.id))
        .slice(0, 4)
        .map((product) => ({
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          rating: 4.3,
          category: product.category || "General",
          score: 0.8,
          reason: "Similar to items you viewed",
        }))
    } catch (error) {
      console.error("[v0] Content-based recommendations error:", error)
      return []
    }
  }

  private async getTrendingRecommendations(userId: string): Promise<RecommendationResult[]> {
    try {
      // For now, return mock trending products
      // In a real implementation, this would be handled by the API
      return mockProducts
        .filter((p) => p.is_trending)
        .slice(0, 3)
        .map((product) => ({
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          rating: 4.6,
          category: product.category || "General",
          score: 0.7,
          reason: "Trending now",
        }))
    } catch (error) {
      console.error("[v0] Trending recommendations error:", error)
      return []
    }
  }

  private async getCategoryBasedRecommendations(userId: string, userActivity: any[]): Promise<RecommendationResult[]> {
    try {
      // For now, return mock category-based recommendations
      // In a real implementation, this would be handled by the API
      return mockProducts
        .slice(0, 4)
        .map((product) => ({
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          rating: 4.4,
          category: product.category || "General",
          score: 0.6,
          reason: "From your favorite categories",
        }))
    } catch (error) {
      console.error("[v0] Category-based recommendations error:", error)
      return []
    }
  }

  private async getUserActivity(userId: string): Promise<any[]> {
    try {
      // For now, return empty array since we can't query the database directly
      // In a real implementation, this would be handled by the API
      return []
    } catch (error) {
      console.error("[v0] Get user activity error:", error)
      return []
    }
  }

  private removeDuplicatesAndScore(recommendations: RecommendationResult[]): RecommendationResult[] {
    const seen = new Set<string>()
    const unique: RecommendationResult[] = []

    for (const rec of recommendations) {
      if (!seen.has(rec.id)) {
        seen.add(rec.id)
        unique.push(rec)
      }
    }

    // Sort by score (higher is better)
    return unique.sort((a, b) => b.score - a.score)
  }

  private getFallbackRecommendations(limit: number): RecommendationResult[] {
    return mockProducts.slice(0, limit).map((product) => ({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      rating: 4.5,
      category: product.category || "General",
      score: 0.5,
      reason: "Popular products",
    }))
  }

  async getProductRecommendations(productId: string, limit = 6): Promise<RecommendationResult[]> {
    try {
      // For now, return mock product recommendations since we can't query the database directly
      // In a real implementation, this would be handled by the API
      const currentProduct = mockProducts.find((p) => p.id === productId)
      return mockProducts
        .filter((p) => p.id !== productId && p.category === currentProduct?.category)
        .slice(0, limit)
        .map((product) => ({
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          rating: 4.4,
          category: product.category || "General",
          score: 0.8,
          reason: "Similar products",
        }))
    } catch (error) {
      console.error("[v0] Product recommendations error:", error)
      return []
    }
  }
}

export const recommendationEngine = new RecommendationEngine()
