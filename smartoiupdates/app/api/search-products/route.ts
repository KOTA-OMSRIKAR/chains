import { type NextRequest, NextResponse } from "next/server"
import { dbService } from "@/lib/database-service"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get("q")
    const category = searchParams.get("category")
    const minPrice = searchParams.get("min_price")
    const maxPrice = searchParams.get("max_price")
    const limit = searchParams.get("limit") || "20"

    const filters = {
      search: query,
      category_id: category,
      min_price: minPrice ? Number.parseFloat(minPrice) : undefined,
      max_price: maxPrice ? Number.parseFloat(maxPrice) : undefined,
      limit: Number.parseInt(limit),
    }

    const result = await dbService.getProducts(filters)

    if (result.success) {
      return NextResponse.json({
        success: true,
        products: result.data,
        count: result.data.length,
      })
    }

    return NextResponse.json(
      {
        success: false,
        error: result.error,
      },
      { status: 500 },
    )
  } catch (error) {
    console.error("[v0] Search products API error:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
      },
      { status: 500 },
    )
  }
}
