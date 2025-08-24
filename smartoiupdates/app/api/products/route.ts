import { type NextRequest, NextResponse } from "next/server"
import { DatabaseService } from "@/lib/database-service"
import jwt from "jsonwebtoken"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

// GET - Fetch products with filters
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    const filters = {
      category_id: searchParams.get("category_id"),
      seller_id: searchParams.get("seller_id"),
      search: searchParams.get("search"),
      min_price: searchParams.get("min_price") ? Number.parseFloat(searchParams.get("min_price")!) : undefined,
      max_price: searchParams.get("max_price") ? Number.parseFloat(searchParams.get("max_price")!) : undefined,
      limit: searchParams.get("limit") ? Number.parseInt(searchParams.get("limit")!) : 20,
    }

    const db = DatabaseService.getInstance()
    const result = await db.getProducts(filters)

    if (result.success) {
      return NextResponse.json({
        success: true,
        products: result.data,
      })
    }

    return NextResponse.json({ error: result.error }, { status: 500 })
  } catch (error) {
    console.error("Get products error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST - Create new product
export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    // Verify JWT token
    const decoded = jwt.verify(token, JWT_SECRET) as any

    if (decoded.userType !== "seller") {
      return NextResponse.json({ error: "Seller access required" }, { status: 403 })
    }

    const productData = await request.json()

    // Generate unique product ID
    const productId = `product_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    // Get seller ID from database
    const db = DatabaseService.getInstance()
    const user = await db.getUserById(decoded.userId)

    if (!user || !user.seller_id) {
      return NextResponse.json({ error: "Seller profile not found" }, { status: 404 })
    }

    const product = {
      id: productId,
      seller_id: user.seller_id,
      name: productData.name,
      slug: productData.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      description: productData.description,
      short_description: productData.description.substring(0, 150),
      price: Number.parseFloat(productData.price),
      compare_price: productData.compare_price ? Number.parseFloat(productData.compare_price) : null,
      sku: productData.sku || `SKU-${productId}`,
      stock_quantity: Number.parseInt(productData.stock_quantity) || 0,
      images: productData.images || [productData.image_url || "/modern-tech-product.png"],
      specifications: productData.specifications || {},
      tags: productData.tags || [],
      category_id: productData.category_id,
      is_featured: productData.is_featured || false,
      is_active: true,
    }

    const result = await db.createProductWithTransaction(product)

    if (result.success) {
      return NextResponse.json({
        success: true,
        product: result.data,
      })
    }

    return NextResponse.json({ error: result.error }, { status: 500 })
  } catch (error) {
    console.error("Create product error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
