import { type NextRequest, NextResponse } from "next/server"
import { OrderTrackingService } from "@/lib/order-tracking-service"
import jwt from "jsonwebtoken"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

// POST - Simulate order progress for demo purposes
export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const decoded = jwt.verify(token, JWT_SECRET) as any
    const { orderId } = await request.json()

    if (!orderId) {
      return NextResponse.json({ error: "Order ID is required" }, { status: 400 })
    }

    const trackingService = OrderTrackingService.getInstance()

    // Start simulation
    await trackingService.simulateOrderProgress(
      orderId,
      decoded.email || "customer@example.com",
      decoded.name || "Customer",
    )

    return NextResponse.json({
      success: true,
      message: "Order progress simulation started. Status updates will be sent via email.",
    })
  } catch (error) {
    console.error("Simulate order progress error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
