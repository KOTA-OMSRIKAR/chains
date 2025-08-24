import { type NextRequest, NextResponse } from "next/server"
import { recommendationEngine } from "@/lib/recommendation-engine"
import { dbService } from "@/lib/database-service"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("user_id")
    const productId = searchParams.get("product_id")
    const type = searchParams.get("type") || "personalized"
    const limit = Number.parseInt(searchParams.get("limit") || "10")

    if (!userId && !productId) {
      return NextResponse.json({ success: false, error: "User ID or Product ID is required" }, { status: 400 })
    }

    let recommendations = []

    if (type === "personalized" && userId) {
      recommendations = await recommendationEngine.getPersonalizedRecommendations(userId, limit)
    } else if (type === "product" && productId) {
      recommendations = await recommendationEngine.getProductRecommendations(productId, limit)
    } else if (type === "similar" && userId && productId) {
      await dbService.trackUserActivity(userId, productId, "view")
      recommendations = await recommendationEngine.getProductRecommendations(productId, limit)
    }

    return NextResponse.json({
      success: true,
      recommendations,
      count: recommendations.length,
      type,
    })
  } catch (error) {
    console.error("[v0] Recommendations API error:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
