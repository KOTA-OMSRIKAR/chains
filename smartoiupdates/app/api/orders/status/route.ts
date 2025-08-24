import { type NextRequest, NextResponse } from "next/server"
import { EmailService } from "@/lib/email-service"

export async function POST(request: NextRequest) {
  try {
    const { orderId, status, message, userEmail, userName, trackingNumber } = await request.json()

    // Send status update email
    const statusEmail = EmailService.generateOrderStatusEmail(
      userEmail,
      userName,
      orderId,
      status,
      message,
      trackingNumber,
    )

    const emailSent = await EmailService.sendEmail(statusEmail)

    console.log(`📧 Order status update email ${emailSent ? "sent" : "failed"} for order ${orderId}`)

    return NextResponse.json({
      success: true,
      message: `Order status updated to ${status}`,
      emailSent,
    })
  } catch (error) {
    console.error("❌ Error updating order status:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to update order status",
      },
      { status: 500 },
    )
  }
}
