import { type NextRequest, NextResponse } from "next/server"
import { dbService } from "@/lib/database-service"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get("q")

    if (!query || query.length < 2) {
      return NextResponse.json({ success: true, suggestions: [] })
    }

    const productSuggestions = await dbService.getProducts({
      search: query,
      limit: 5,
    })

    const suggestions = []

    if (productSuggestions.success) {
      productSuggestions.data.forEach((product: any) => {
        suggestions.push({
          id: `product-${product.id}`,
          text: product.name,
          type: "product",
          count: 1,
        })
      })
    }

    const categories = ["electronics", "clothing", "home", "sports", "books"]
    categories.forEach((category) => {
      if (category.toLowerCase().includes(query.toLowerCase())) {
        suggestions.push({
          id: `category-${category}`,
          text: category,
          type: "category",
          count: Math.floor(Math.random() * 50) + 10,
        })
      }
    })

    const brands = ["Apple", "Samsung", "Sony", "Nike", "Adidas"]
    brands.forEach((brand) => {
      if (brand.toLowerCase().includes(query.toLowerCase())) {
        suggestions.push({
          id: `brand-${brand}`,
          text: brand,
          type: "brand",
          count: Math.floor(Math.random() * 30) + 5,
        })
      }
    })

    return NextResponse.json({
      success: true,
      suggestions: suggestions.slice(0, 8),
    })
  } catch (error) {
    console.error("[v0] Search suggestions API error:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
