import { type NextRequest, NextResponse } from "next/server"
import { DatabaseService } from "@/lib/database-service"
import jwt from "jsonwebtoken"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

// GET - Get specific order details
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const decoded = jwt.verify(token, JWT_SECRET) as any
    const db = DatabaseService.getInstance()

    // Get order details
    const orderQuery = `
      SELECT * FROM orders 
      WHERE id = ? AND user_id = ?
    `
    const orderResult = await db.executeMySQLQuery(orderQuery, [params.id, decoded.userId])

    if (!orderResult.success || orderResult.data.length === 0) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }

    const order = orderResult.data[0]

    // Get order items
    const itemsQuery = `
      SELECT oi.*, p.name, p.images, s.shop_name
      FROM order_items oi
      LEFT JOIN products p ON oi.product_id = p.id
      LEFT JOIN sellers s ON oi.seller_id = s.id
      WHERE oi.order_id = ?
    `
    const itemsResult = await db.executeMySQLQuery(itemsQuery, [params.id])

    if (itemsResult.success) {
      // Parse JSON fields
      order.shipping_address =
        typeof order.shipping_address === "string" ? JSON.parse(order.shipping_address) : order.shipping_address
      order.billing_address =
        typeof order.billing_address === "string" ? JSON.parse(order.billing_address) : order.billing_address

      const items = itemsResult.data.map((item: any) => ({
        ...item,
        images: typeof item.images === "string" ? JSON.parse(item.images) : item.images,
        product_snapshot:
          typeof item.product_snapshot === "string" ? JSON.parse(item.product_snapshot) : item.product_snapshot,
      }))

      return NextResponse.json({
        success: true,
        order: {
          ...order,
          items: items,
        },
      })
    }

    return NextResponse.json({ error: "Failed to fetch order items" }, { status: 500 })
  } catch (error) {
    console.error("[v0] Get order details error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// PUT - Update order status (for sellers/admin)
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const decoded = jwt.verify(token, JWT_SECRET) as any
    const { status, trackingNumber } = await request.json()

    if (!status) {
      return NextResponse.json({ error: "Status is required" }, { status: 400 })
    }

    const validStatuses = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "refunded"]
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 })
    }

    const db = DatabaseService.getInstance()

    // Check if user has permission to update this order
    let permissionQuery = "SELECT id FROM orders WHERE id = ?"
    let permissionParams = [params.id]

    if (decoded.userType === "customer") {
      // Customers can only cancel their own pending orders
      if (status !== "cancelled") {
        return NextResponse.json({ error: "Customers can only cancel orders" }, { status: 403 })
      }
      permissionQuery += " AND user_id = ? AND status = 'pending'"
      permissionParams.push(decoded.userId)
    } else if (decoded.userType === "seller") {
      // Sellers can update orders for their products
      permissionQuery = `
        SELECT DISTINCT o.id FROM orders o
        JOIN order_items oi ON o.id = oi.order_id
        JOIN sellers s ON oi.seller_id = s.id
        WHERE o.id = ? AND s.user_id = ?
      `
      permissionParams = [params.id, decoded.userId]
    }
    // Admin can update any order (no additional restrictions)

    const permissionResult = await db.executeMySQLQuery(permissionQuery, permissionParams)

    if (!permissionResult.success || permissionResult.data.length === 0) {
      return NextResponse.json({ error: "Order not found or access denied" }, { status: 404 })
    }

    // Update order
    let updateQuery = "UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP"
    const updateParams = [status]

    if (status === "shipped" && trackingNumber) {
      updateQuery += ", tracking_number = ?, shipped_at = CURRENT_TIMESTAMP"
      updateParams.push(trackingNumber)
    } else if (status === "delivered") {
      updateQuery += ", delivered_at = CURRENT_TIMESTAMP"
    }

    updateQuery += " WHERE id = ?"
    updateParams.push(params.id)

    const result = await db.executeMySQLQuery(updateQuery, updateParams)

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: "Order status updated successfully",
      })
    }

    return NextResponse.json({ error: "Failed to update order status" }, { status: 500 })
  } catch (error) {
    console.error("[v0] Update order status error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
