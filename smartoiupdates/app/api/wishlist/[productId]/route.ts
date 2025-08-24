import { type NextRequest, NextResponse } from "next/server"
import { DatabaseService } from "@/lib/database-service"
import jwt from "jsonwebtoken"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

// DELETE - Remove item from wishlist
export async function DELETE(request: NextRequest, { params }: { params: { productId: string } }) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const decoded = jwt.verify(token, JWT_SECRET) as any
    const db = DatabaseService.getInstance()

    const query = "DELETE FROM wishlist WHERE user_id = ? AND product_id = ?"
    const result = await db.executeMySQLQuery(query, [decoded.userId, params.productId])

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: "Item removed from wishlist successfully",
      })
    }

    return NextResponse.json({ error: "Failed to remove item from wishlist" }, { status: 500 })
  } catch (error) {
    console.error("[v0] Remove from wishlist error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
