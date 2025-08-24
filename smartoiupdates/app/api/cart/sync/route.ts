import { type NextRequest, NextResponse } from "next/server"
import { CartSyncService } from "@/lib/cart-sync-service"
import jwt from "jsonwebtoken"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

// POST - Manual cart synchronization
export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const decoded = jwt.verify(token, JWT_SECRET) as any
    const cartSync = CartSyncService.getInstance()

    // Sync localStorage cart with database
    const result = await cartSync.syncCartOnLogin(decoded.userId)

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: "Cart synchronized successfully",
        data: result.data,
      })
    }

    return NextResponse.json({ error: result.error }, { status: 500 })
  } catch (error) {
    console.error("Cart sync error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// GET - Get cart synchronization status
export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const decoded = jwt.verify(token, JWT_SECRET) as any
    const cartSync = CartSyncService.getInstance()

    const summary = await cartSync.getCartSummary(decoded.userId)

    if (summary.success) {
      return NextResponse.json({
        success: true,
        ...summary.data,
        lastSync: new Date().toISOString(),
      })
    }

    return NextResponse.json({ error: summary.error }, { status: 500 })
  } catch (error) {
    console.error("Get cart sync status error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
