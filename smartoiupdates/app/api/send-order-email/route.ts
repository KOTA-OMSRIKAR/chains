import { type NextRequest, NextResponse } from "next/server"
import { EmailService } from "@/lib/email-service"

export async function POST(request: NextRequest) {
  try {
    const { email, orderId, total, items, customerName, trackingNumber, shippingAddress } = await request.json()

    const orderEmail = EmailService.generateOrderConfirmationEmail(
      email,
      customerName,
      orderId,
      total,
      items,
      trackingNumber,
      shippingAddress,
    )

    // Try to send real email first
    const emailSent = await EmailService.sendEmail(orderEmail)

    if (emailSent) {
      console.log("✅ ORDER CONFIRMATION EMAIL SENT SUCCESSFULLY")
      console.log(`📬 To: ${email}`)
      console.log(`🆔 Order ID: ${orderId}`)
      console.log(`💰 Total: $${total.toFixed(2)}`)

      return NextResponse.json({
        success: true,
        message: "Order confirmation email sent successfully!",
        emailPreview: orderEmail.html,
        trackingNumber,
        orderId,
        realEmailSent: true,
      })
    } else {
      // Fallback to demo mode if email service fails
      console.log("⚠️ Real email failed, showing demo preview")
      console.log("📧 ORDER CONFIRMATION EMAIL (DEMO MODE)")
      console.log(`📬 To: ${email}`)
      console.log(`🆔 Order ID: ${orderId}`)

      return NextResponse.json({
        success: true,
        message: "Order confirmation email prepared (demo mode). Check browser console for preview.",
        emailPreview: orderEmail.html,
        trackingNumber,
        orderId,
        realEmailSent: false,
      })
    }
  } catch (error) {
    console.error("❌ Error sending order confirmation email:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to send order confirmation email",
      },
      { status: 500 },
    )
  }
}
