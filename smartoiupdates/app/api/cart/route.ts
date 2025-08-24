import { type NextRequest, NextResponse } from "next/server"
import { DatabaseService } from "@/lib/database-service"
import jwt from "jsonwebtoken"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

// GET - Get user's cart items
export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const decoded = jwt.verify(token, JWT_SECRET) as any
    const db = DatabaseService.getInstance()

    const result = await db.getCartItems(decoded.userId)

    if (result.success) {
      return NextResponse.json({
        success: true,
        cartItems: result.data,
        totalItems: result.data.reduce((sum: number, item: any) => sum + item.quantity, 0),
        totalPrice: result.data.reduce((sum: number, item: any) => sum + item.total_price, 0),
      })
    }

    return NextResponse.json({ error: result.error }, { status: 500 })
  } catch (error) {
    console.error("[v0] Get cart error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST - Add item to cart
export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const decoded = jwt.verify(token, JWT_SECRET) as any
    const { productId, quantity = 1 } = await request.json()

    if (!productId) {
      return NextResponse.json({ error: "Product ID is required" }, { status: 400 })
    }

    if (quantity < 1) {
      return NextResponse.json({ error: "Quantity must be at least 1" }, { status: 400 })
    }

    const db = DatabaseService.getInstance()
    const result = await db.addToCart(decoded.userId, productId, quantity)

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: "Item added to cart successfully",
        data: result.data,
      })
    }

    return NextResponse.json({ error: result.error }, { status: 400 })
  } catch (error) {
    console.error("[v0] Add to cart error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// PUT - Update cart item quantity
export async function PUT(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const decoded = jwt.verify(token, JWT_SECRET) as any
    const { productId, quantity } = await request.json()

    if (!productId || quantity < 0) {
      return NextResponse.json({ error: "Valid product ID and quantity required" }, { status: 400 })
    }

    const db = DatabaseService.getInstance()

    if (quantity === 0) {
      // Remove item if quantity is 0
      const query = "DELETE FROM shopping_cart WHERE user_id = ? AND product_id = ?"
      const result = await db.executeMySQLQuery(query, [decoded.userId, productId])

      if (result.success) {
        return NextResponse.json({
          success: true,
          message: "Item removed from cart",
        })
      }
    } else {
      // Update quantity
      const query = `
        UPDATE shopping_cart 
        SET quantity = ?, updated_at = CURRENT_TIMESTAMP 
        WHERE user_id = ? AND product_id = ?
      `
      const result = await db.executeMySQLQuery(query, [quantity, decoded.userId, productId])

      if (result.success) {
        return NextResponse.json({
          success: true,
          message: "Cart updated successfully",
        })
      }
    }

    return NextResponse.json({ error: "Failed to update cart" }, { status: 500 })
  } catch (error) {
    console.error("[v0] Update cart error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// DELETE - Clear entire cart
export async function DELETE(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const decoded = jwt.verify(token, JWT_SECRET) as any
    const db = DatabaseService.getInstance()

    const query = "DELETE FROM shopping_cart WHERE user_id = ?"
    const result = await db.executeMySQLQuery(query, [decoded.userId])

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: "Cart cleared successfully",
      })
    }

    return NextResponse.json({ error: "Failed to clear cart" }, { status: 500 })
  } catch (error) {
    console.error("[v0] Clear cart error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
