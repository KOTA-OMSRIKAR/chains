import { type NextRequest, NextResponse } from "next/server"
import { DatabaseService } from "@/lib/database-service"
import jwt from "jsonwebtoken"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

// GET - Get user's wishlist items
export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const decoded = jwt.verify(token, JWT_SECRET) as any
    const db = DatabaseService.getInstance()

    const query = `
      SELECT w.*, p.name, p.price, p.images, p.short_description
      FROM wishlist w
      JOIN products p ON w.product_id = p.id
      WHERE w.user_id = ? AND p.is_active = 1
      ORDER BY w.created_at DESC
    `

    const result = await db.executeMySQLQuery(query, [decoded.userId])

    if (result.success) {
      // Parse images JSON for each item
      const wishlistItems = result.data.map((item: any) => ({
        ...item,
        images: typeof item.images === "string" ? JSON.parse(item.images) : item.images,
      }))

      return NextResponse.json({
        success: true,
        wishlistItems,
      })
    }

    return NextResponse.json({ error: result.error }, { status: 500 })
  } catch (error) {
    console.error("[v0] Get wishlist error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST - Add item to wishlist
export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const decoded = jwt.verify(token, JWT_SECRET) as any
    const { productId } = await request.json()

    if (!productId) {
      return NextResponse.json({ error: "Product ID is required" }, { status: 400 })
    }

    const db = DatabaseService.getInstance()

    // Check if item already exists
    const existsQuery = "SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?"
    const existsResult = await db.executeMySQLQuery(existsQuery, [decoded.userId, productId])

    if (existsResult.success && existsResult.data.length > 0) {
      return NextResponse.json({ error: "Item already in wishlist" }, { status: 409 })
    }

    // Add to wishlist
    const insertQuery = "INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)"
    const result = await db.executeMySQLQuery(insertQuery, [decoded.userId, productId])

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: "Item added to wishlist successfully",
      })
    }

    return NextResponse.json({ error: "Failed to add item to wishlist" }, { status: 500 })
  } catch (error) {
    console.error("[v0] Add to wishlist error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
