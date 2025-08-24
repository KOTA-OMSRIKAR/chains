import { type NextRequest, NextResponse } from "next/server"
import { DatabaseService } from "@/lib/database-service"
import jwt from "jsonwebtoken"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

// POST - Mark review as helpful
export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const decoded = jwt.verify(token, JWT_SECRET) as any
    const { reviewId } = await request.json()

    if (!reviewId) {
      return NextResponse.json({ error: "Review ID is required" }, { status: 400 })
    }

    const db = DatabaseService.getInstance()

    // Increment helpful count
    const updateQuery = `
      UPDATE product_reviews 
      SET helpful_count = helpful_count + 1 
      WHERE id = ?
    `
    const result = await db.executeMySQLQuery(updateQuery, [reviewId])

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: "Review marked as helpful",
      })
    }

    return NextResponse.json({ error: "Failed to mark review as helpful" }, { status: 500 })
  } catch (error) {
    console.error("Mark helpful error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
