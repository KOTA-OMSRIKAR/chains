import { type NextRequest, NextResponse } from "next/server"
import { DatabaseService } from "@/lib/database-service"
import jwt from "jsonwebtoken"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

// GET - Get user's orders
export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const decoded = jwt.verify(token, JWT_SECRET) as any
    const { searchParams } = new URL(request.url)

    const limit = searchParams.get("limit") ? Number.parseInt(searchParams.get("limit")!) : 10
    const offset = searchParams.get("offset") ? Number.parseInt(searchParams.get("offset")!) : 0
    const status = searchParams.get("status")

    const db = DatabaseService.getInstance()

    let query = `
      SELECT o.*, 
        COUNT(oi.id) as item_count,
        GROUP_CONCAT(DISTINCT p.name SEPARATOR ', ') as product_names
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      LEFT JOIN products p ON oi.product_id = p.id
      WHERE o.user_id = ?
    `

    const params = [decoded.userId]

    if (status) {
      query += " AND o.status = ?"
      params.push(status)
    }

    query += `
      GROUP BY o.id
      ORDER BY o.created_at DESC
      LIMIT ? OFFSET ?
    `
    params.push(limit, offset)

    const result = await db.executeMySQLQuery(query, params)

    if (result.success) {
      return NextResponse.json({
        success: true,
        orders: result.data,
      })
    }

    return NextResponse.json({ error: result.error }, { status: 500 })
  } catch (error) {
    console.error("[v0] Get orders error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST - Create new order
export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const decoded = jwt.verify(token, JWT_SECRET) as any
    const orderData = await request.json()

    const { paymentMethod, shippingAddress, billingAddress, notes } = orderData

    if (!paymentMethod || !shippingAddress) {
      return NextResponse.json(
        {
          error: "Payment method and shipping address are required",
        },
        { status: 400 },
      )
    }

    const db = DatabaseService.getInstance()

    // Get cart items
    const cartResult = await db.getCartItems(decoded.userId)

    if (!cartResult.success || cartResult.data.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 })
    }

    // Calculate totals
    const subtotal = cartResult.data.reduce((sum: number, item: any) => sum + item.total_price, 0)
    const taxAmount = subtotal * 0.08 // 8% tax
    const shippingAmount = subtotal > 50 ? 0 : 9.99 // Free shipping over $50
    const totalAmount = subtotal + taxAmount + shippingAmount

    // Generate order ID and number
    const orderId = `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const orderNumber = `ORD-${Date.now()}`

    // Prepare order data
    const order = {
      id: orderId,
      user_id: decoded.userId,
      order_number: orderNumber,
      status: "pending",
      payment_status: "pending",
      payment_method: paymentMethod,
      subtotal: subtotal,
      tax_amount: taxAmount,
      shipping_amount: shippingAmount,
      discount_amount: 0,
      total_amount: totalAmount,
      currency: "USD",
      shipping_address: shippingAddress,
      billing_address: billingAddress || shippingAddress,
      notes: notes || null,
    }

    // Prepare order items
    const orderItems = cartResult.data.map((item: any) => ({
      product_id: item.product_id,
      seller_id: item.seller_id || "default_seller",
      quantity: item.quantity,
      unit_price: item.price,
      total_price: item.total_price,
      product_snapshot: {
        name: item.name,
        description: item.short_description,
        images: item.images,
        sku: item.sku || "",
      },
    }))

    // Create order with transaction
    const result = await db.createOrder(order, orderItems)

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: "Order created successfully",
        order: {
          id: orderId,
          orderNumber: orderNumber,
          totalAmount: totalAmount,
          status: "pending",
        },
      })
    }

    return NextResponse.json({ error: result.error }, { status: 500 })
  } catch (error) {
    console.error("[v0] Create order error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
