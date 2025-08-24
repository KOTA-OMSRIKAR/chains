import { type NextRequest, NextResponse } from "next/server"
import { OrderTrackingService } from "@/lib/order-tracking-service"
import jwt from "jsonwebtoken"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

// GET - Get tracking history for an order
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const orderId = searchParams.get("orderId")

    if (!orderId) {
      return NextResponse.json({ error: "Order ID is required" }, { status: 400 })
    }

    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const decoded = jwt.verify(token, JWT_SECRET) as any
    const trackingService = OrderTrackingService.getInstance()

    // Get tracking history
    const result = await trackingService.getOrderTrackingHistory(orderId)

    if (result.success) {
      return NextResponse.json({
        success: true,
        trackingHistory: result.data,
      })
    }

    return NextResponse.json({ error: result.error }, { status: 500 })
  } catch (error) {
    console.error("Get tracking history error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST - Update order status (for sellers/admin)
export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const decoded = jwt.verify(token, JWT_SECRET) as any
    const updateData = await request.json()

    // Validate required fields
    if (!updateData.orderId || !updateData.status || !updateData.message) {
      return NextResponse.json({ error: "Order ID, status, and message are required" }, { status: 400 })
    }

    const validStatuses = [
      "pending",
      "confirmed",
      "processing",
      "packed",
      "shipped",
      "out_for_delivery",
      "delivered",
      "cancelled",
      "refunded",
    ]
    if (!validStatuses.includes(updateData.status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 })
    }

    const trackingService = OrderTrackingService.getInstance()

    // Add updatedBy to the update data
    updateData.updatedBy = decoded.userId

    const result = await trackingService.updateOrderStatus(updateData)

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: "Order status updated successfully",
      })
    }

    return NextResponse.json({ error: result.error }, { status: 500 })
  } catch (error) {
    console.error("Update order status error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
