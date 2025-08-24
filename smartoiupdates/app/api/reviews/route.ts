import { type NextRequest, NextResponse } from "next/server"
import { DatabaseService } from "@/lib/database-service"
import jwt from "jsonwebtoken"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

// GET - Get reviews for a product
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const productId = searchParams.get("productId")

    if (!productId) {
      return NextResponse.json({ error: "Product ID is required" }, { status: 400 })
    }

    const db = DatabaseService.getInstance()

    const query = `
      SELECT r.*, u.name as user_name
      FROM product_reviews r
      LEFT JOIN users u ON r.user_id = u.id
      WHERE r.product_id = ? AND r.is_approved = true
      ORDER BY r.created_at DESC
    `

    const result = await db.executeMySQLQuery(query, [productId])

    if (result.success) {
      const reviews = result.data.map((review: any) => ({
        id: review.id,
        rating: review.rating,
        title: review.title,
        comment: review.comment,
        created_at: review.created_at,
        is_verified_purchase: review.is_verified_purchase,
        helpful_count: review.helpful_count,
        user: {
          name: review.user_name || "Anonymous User",
        },
      }))

      return NextResponse.json({
        success: true,
        reviews,
      })
    }

    return NextResponse.json({ error: "Failed to fetch reviews" }, { status: 500 })
  } catch (error) {
    console.error("Get reviews error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST - Create a new review
export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const decoded = jwt.verify(token, JWT_SECRET) as any
    const { productId, rating, title, comment } = await request.json()

    if (!productId || !rating || !comment) {
      return NextResponse.json({ error: "Product ID, rating, and comment are required" }, { status: 400 })
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Rating must be between 1 and 5" }, { status: 400 })
    }

    const db = DatabaseService.getInstance()

    // Check if user already reviewed this product
    const existingReviewQuery = `
      SELECT id FROM product_reviews 
      WHERE product_id = ? AND user_id = ?
    `
    const existingResult = await db.executeMySQLQuery(existingReviewQuery, [productId, decoded.userId])

    if (existingResult.success && existingResult.data.length > 0) {
      return NextResponse.json({ error: "You have already reviewed this product" }, { status: 409 })
    }

    // Check if user has purchased this product (for verified purchase badge)
    const purchaseQuery = `
      SELECT COUNT(*) as purchase_count
      FROM order_items oi
      JOIN orders o ON oi.order_id = o.id
      WHERE o.user_id = ? AND oi.product_id = ? AND o.status = 'delivered'
    `
    const purchaseResult = await db.executeMySQLQuery(purchaseQuery, [decoded.userId, productId])
    const isVerifiedPurchase = purchaseResult.success && purchaseResult.data[0]?.purchase_count > 0

    // Insert new review
    const insertQuery = `
      INSERT INTO product_reviews (product_id, user_id, rating, title, comment, is_verified_purchase)
      VALUES (?, ?, ?, ?, ?, ?)
    `
    const insertResult = await db.executeMySQLQuery(insertQuery, [
      productId,
      decoded.userId,
      rating,
      title || null,
      comment,
      isVerifiedPurchase,
    ])

    if (insertResult.success) {
      return NextResponse.json({
        success: true,
        message: "Review submitted successfully",
        isVerifiedPurchase,
      })
    }

    return NextResponse.json({ error: "Failed to submit review" }, { status: 500 })
  } catch (error) {
    console.error("Create review error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
