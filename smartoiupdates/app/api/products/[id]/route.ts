import { type NextRequest, NextResponse } from "next/server"
import { DatabaseService } from "@/lib/database-service"
import jwt from "jsonwebtoken"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

// GET - Get single product
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const db = DatabaseService.getInstance()
    const result = await db.getProducts({ product_id: params.id })

    if (result.success && result.data.length > 0) {
      return NextResponse.json({
        success: true,
        product: result.data[0],
      })
    }

    return NextResponse.json({ error: "Product not found" }, { status: 404 })
  } catch (error) {
    console.error("Get product error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// PUT - Update product
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const decoded = jwt.verify(token, JWT_SECRET) as any

    if (decoded.userType !== "seller") {
      return NextResponse.json({ error: "Seller access required" }, { status: 403 })
    }

    const updateData = await request.json()
    const db = DatabaseService.getInstance()

    // Verify product belongs to seller
    const productResult = await db.getProducts({ product_id: params.id })

    if (!productResult.success || productResult.data.length === 0) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    const user = await db.getUserById(decoded.userId)
    if (productResult.data[0].seller_id !== user.seller_id) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    // Update product
    const query = `
      UPDATE products SET 
        name = ?, description = ?, price = ?, stock_quantity = ?, 
        images = ?, specifications = ?, tags = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `

    const params_array = [
      updateData.name || productResult.data[0].name,
      updateData.description || productResult.data[0].description,
      updateData.price !== undefined ? Number.parseFloat(updateData.price) : productResult.data[0].price,
      updateData.stock_quantity !== undefined
        ? Number.parseInt(updateData.stock_quantity)
        : productResult.data[0].stock_quantity,
      JSON.stringify(updateData.images || productResult.data[0].images),
      JSON.stringify(updateData.specifications || productResult.data[0].specifications),
      JSON.stringify(updateData.tags || productResult.data[0].tags),
      params.id,
    ]

    const result = await db.executeMySQLQuery(query, params_array)

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: "Product updated successfully",
      })
    }

    return NextResponse.json({ error: result.error }, { status: 500 })
  } catch (error) {
    console.error("Update product error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// DELETE - Delete product
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const decoded = jwt.verify(token, JWT_SECRET) as any

    if (decoded.userType !== "seller") {
      return NextResponse.json({ error: "Seller access required" }, { status: 403 })
    }

    const db = DatabaseService.getInstance()

    // Verify product belongs to seller
    const productResult = await db.getProducts({ product_id: params.id })

    if (!productResult.success || productResult.data.length === 0) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    const user = await db.getUserById(decoded.userId)
    if (productResult.data[0].seller_id !== user.seller_id) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    // Soft delete product
    const query = `UPDATE products SET is_active = false, updated_at = CURRENT_TIMESTAMP WHERE id = ?`
    const result = await db.executeMySQLQuery(query, [params.id])

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: "Product deleted successfully",
      })
    }

    return NextResponse.json({ error: result.error }, { status: 500 })
  } catch (error) {
    console.error("Delete product error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
