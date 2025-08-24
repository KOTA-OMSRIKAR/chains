import { type NextRequest, NextResponse } from "next/server"
import { DatabaseService } from "@/lib/database-service"
import jwt from "jsonwebtoken"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

// PUT - Update a review
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const decoded = jwt.verify(token, JWT_SECRET) as any
    const { rating, title, comment } = await request.json()

    if (!rating || !comment) {
      return NextResponse.json({ error: "Rating and comment are required" }, { status: 400 })
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Rating must be between 1 and 5" }, { status: 400 })
    }

    const db = DatabaseService.getInstance()

    // Check if review exists and belongs to user
    const checkQuery = `
      SELECT user_id FROM product_reviews WHERE id = ?
    `
    const checkResult = await db.executeMySQLQuery(checkQuery, [params.id])

    if (!checkResult.success || checkResult.data.length === 0) {
      return NextResponse.json({ error: "Review not found" }, { status: 404 })
    }

    if (checkResult.data[0].user_id !== decoded.userId) {
      return NextResponse.json({ error: "You can only edit your own reviews" }, { status: 403 })
    }

    // Update review
    const updateQuery = `
      UPDATE product_reviews 
      SET rating = ?, title = ?, comment = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `
    const updateResult = await db.executeMySQLQuery(updateQuery, [rating, title || null, comment, params.id])

    if (updateResult.success) {
      return NextResponse.json({
        success: true,
        message: "Review updated successfully",
      })
    }

    return NextResponse.json({ error: "Failed to update review" }, { status: 500 })
  } catch (error) {
    console.error("Update review error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// DELETE - Delete a review
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const decoded = jwt.verify(token, JWT_SECRET) as any
    const db = DatabaseService.getInstance()

    // Check if review exists and belongs to user
    const checkQuery = `
      SELECT user_id FROM product_reviews WHERE id = ?
    `
    const checkResult = await db.executeMySQLQuery(checkQuery, [params.id])

    if (!checkResult.success || checkResult.data.length === 0) {
      return NextResponse.json({ error: "Review not found" }, { status: 404 })
    }

    if (checkResult.data[0].user_id !== decoded.userId) {
      return NextResponse.json({ error: "You can only delete your own reviews" }, { status: 403 })
    }

    // Delete review
    const deleteQuery = `DELETE FROM product_reviews WHERE id = ?`
    const deleteResult = await db.executeMySQLQuery(deleteQuery, [params.id])

    if (deleteResult.success) {
      return NextResponse.json({
        success: true,
        message: "Review deleted successfully",
      })
    }

    return NextResponse.json({ error: "Failed to delete review" }, { status: 500 })
  } catch (error) {
    console.error("Delete review error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
