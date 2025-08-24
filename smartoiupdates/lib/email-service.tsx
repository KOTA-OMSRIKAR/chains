import nodemailer from "nodemailer"

// Email configuration - you'll need to set these environment variables
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: Number.parseInt(process.env.SMTP_PORT || "587"),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
})

export interface EmailTemplate {
  to: string
  subject: string
  html: string
  text?: string
}

export class EmailService {
  static async sendEmail(template: EmailTemplate): Promise<boolean> {
    try {
      const info = await transporter.sendMail({
        from: `"Trendify" <${process.env.SMTP_USER}>`,
        to: template.to,
        subject: template.subject,
        html: template.html,
        text: template.text,
      })

      console.log("✅ Email sent successfully:", info.messageId)
      return true
    } catch (error) {
      console.error("❌ Error sending email:", error)
      return false
    }
  }

  static generateWelcomeEmail(userEmail: string, userName: string): EmailTemplate {
    return {
      to: userEmail,
      subject: "Welcome to Trendify! 🎉",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f9f9f9; padding: 20px;">
          <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #2563eb; margin: 0;">🛍️ Trendify</h1>
              <h2 style="color: #333; margin: 10px 0;">Welcome to Our Community!</h2>
            </div>

            <div style="background: #e3f2fd; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
              <h3 style="margin: 0; color: #1976d2;">Hello ${userName}! 👋</h3>
              <p style="margin: 10px 0 0 0; color: #666;">Thank you for joining Trendify. We're excited to have you!</p>
            </div>

            <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="margin-top: 0; color: #333;">🚀 Get Started</h3>
              <ul style="color: #666; line-height: 1.8;">
                <li>Browse our amazing collection of products</li>
                <li>Add items to your wishlist and cart</li>
                <li>Enjoy fast and secure checkout</li>
                <li>Track your orders in real-time</li>
              </ul>
            </div>

            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/products" 
                 style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                Start Shopping Now
              </a>
            </div>

            <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
              <p style="color: #666; font-size: 14px; margin: 0;">
                Welcome to the Trendify family! 🛍️<br>
                <em>Happy shopping!</em>
              </p>
            </div>
          </div>
        </div>
      `,
      text: `Welcome to Trendify, ${userName}! Thank you for joining our community. Start shopping at ${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/products`,
    }
  }

  static generateOrderConfirmationEmail(
    userEmail: string,
    userName: string,
    orderId: string,
    total: number,
    items: any[],
    trackingNumber?: string,
    shippingAddress?: any,
  ): EmailTemplate {
    return {
      to: userEmail,
      subject: `Order Confirmation - ${orderId}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f9f9f9; padding: 20px;">
          <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #2563eb; margin: 0;">🛍️ Trendify</h1>
              <h2 style="color: #333; margin: 10px 0;">Order Confirmation</h2>
            </div>

            <div style="background: #e3f2fd; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
              <h3 style="margin: 0; color: #1976d2;">Thank you for your order, ${userName}! 🎉</h3>
              <p style="margin: 10px 0 0 0; color: #666;">Your order has been received and is being processed.</p>
            </div>

            <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="margin-top: 0; color: #333;">📦 Order Details</h3>
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 8px 0; border-bottom: 1px solid #eee;"><strong>Order ID:</strong></td>
                  <td style="padding: 8px 0; border-bottom: 1px solid #eee; text-align: right;">${orderId}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; border-bottom: 1px solid #eee;"><strong>Order Date:</strong></td>
                  <td style="padding: 8px 0; border-bottom: 1px solid #eee; text-align: right;">${new Date().toLocaleDateString()}</td>
                </tr>
                ${
                  trackingNumber
                    ? `
                <tr>
                  <td style="padding: 8px 0; border-bottom: 1px solid #eee;"><strong>Tracking Number:</strong></td>
                  <td style="padding: 8px 0; border-bottom: 1px solid #eee; text-align: right; font-family: monospace;">${trackingNumber}</td>
                </tr>
                `
                    : ""
                }
                <tr>
                  <td style="padding: 8px 0;"><strong>Total Amount:</strong></td>
                  <td style="padding: 8px 0; text-align: right; font-size: 18px; font-weight: bold; color: #2563eb;">$${total.toFixed(2)}</td>
                </tr>
              </table>
            </div>

            ${
              shippingAddress
                ? `
            <div style="background: #f0f9ff; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="margin-top: 0; color: #333;">🚚 Shipping Address</h3>
              <div style="color: #666; line-height: 1.6;">
                <strong>${shippingAddress.name}</strong><br>
                ${shippingAddress.address1}<br>
                ${shippingAddress.address2 ? `${shippingAddress.address2}<br>` : ""}
                ${shippingAddress.city}, ${shippingAddress.zip}<br>
                📞 ${shippingAddress.phone}
              </div>
            </div>
            `
                : ""
            }

            <div style="margin: 20px 0;">
              <h3 style="color: #333;">🛒 Items Ordered:</h3>
              ${items
                .map(
                  (item) => `
                <div style="border: 1px solid #eee; border-radius: 8px; padding: 15px; margin: 10px 0; background: #fafafa;">
                  <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                      <strong style="color: #333;">${item.product_name}</strong><br>
                      <span style="color: #666;">Quantity: ${item.quantity} × $${item.price.toFixed(2)}</span>
                    </div>
                    <div style="text-align: right;">
                      <strong style="color: #2563eb; font-size: 16px;">$${(item.quantity * item.price).toFixed(2)}</strong>
                    </div>
                  </div>
                </div>
              `,
                )
                .join("")}
            </div>

            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
              <h3 style="margin: 0;">📱 Track Your Order</h3>
              <p style="margin: 10px 0;">Your order will be automatically updated with tracking information.</p>
              <a href="${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/orders" 
                 style="color: white; text-decoration: underline;">Check your account dashboard for real-time updates!</a>
            </div>

            <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
              <p style="color: #666; font-size: 14px; margin: 0;">
                Thank you for shopping with Trendify! 🛍️<br>
                <em>Your satisfaction is our priority</em>
              </p>
            </div>
          </div>
        </div>
      `,
      text: `Order Confirmation - ${orderId}. Thank you ${userName}! Your order total is $${total.toFixed(2)}. ${trackingNumber ? `Tracking: ${trackingNumber}` : ""}`,
    }
  }

  static generateOrderStatusEmail(
    userEmail: string,
    userName: string,
    orderId: string,
    status: string,
    message: string,
    trackingNumber?: string,
  ): EmailTemplate {
    const statusEmojis: { [key: string]: string } = {
      received: "📝",
      accepted: "✅",
      processing: "📦",
      shipped: "🚚",
      delivered: "🎉",
    }

    const statusColors: { [key: string]: string } = {
      received: "#3b82f6",
      accepted: "#10b981",
      processing: "#f59e0b",
      shipped: "#8b5cf6",
      delivered: "#059669",
    }

    return {
      to: userEmail,
      subject: `Order Update: ${orderId} - ${status.charAt(0).toUpperCase() + status.slice(1)}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f9f9f9; padding: 20px;">
          <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #2563eb; margin: 0;">🛍️ Trendify</h1>
              <h2 style="color: #333; margin: 10px 0;">Order Update</h2>
            </div>

            <div style="background: ${statusColors[status] || "#f3f4f6"}; color: white; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
              <h3 style="margin: 0;">${statusEmojis[status] || "📋"} ${status.charAt(0).toUpperCase() + status.slice(1)}</h3>
              <p style="margin: 10px 0 0 0; opacity: 0.9;">${message}</p>
            </div>

            <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="margin-top: 0; color: #333;">📦 Order Information</h3>
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 8px 0; border-bottom: 1px solid #eee;"><strong>Order ID:</strong></td>
                  <td style="padding: 8px 0; border-bottom: 1px solid #eee; text-align: right;">${orderId}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; border-bottom: 1px solid #eee;"><strong>Status:</strong></td>
                  <td style="padding: 8px 0; border-bottom: 1px solid #eee; text-align: right; text-transform: capitalize;">${status}</td>
                </tr>
                ${
                  trackingNumber
                    ? `
                <tr>
                  <td style="padding: 8px 0;"><strong>Tracking Number:</strong></td>
                  <td style="padding: 8px 0; text-align: right; font-family: monospace;">${trackingNumber}</td>
                </tr>
                `
                    : ""
                }
              </table>
            </div>

            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/orders" 
                 style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                Track Your Order
              </a>
            </div>

            <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
              <p style="color: #666; font-size: 14px; margin: 0;">
                Thank you for shopping with Trendify! 🛍️<br>
                <em>We'll keep you updated on your order progress</em>
              </p>
            </div>
          </div>
        </div>
      `,
      text: `Order Update: ${orderId} - ${status.charAt(0).toUpperCase() + status.slice(1)}. ${message}. ${trackingNumber ? `Tracking: ${trackingNumber}` : ""}`,
    }
  }
}
