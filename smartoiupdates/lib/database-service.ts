import { getMySQLPool, executeMySQLQuery } from "./mysql"
import { v4 as uuidv4 } from "uuid" // <-- Import the UUID library

// Mock data for when MySQL is not available
const mockUsers = [
  {
    id: "user_1",
    email: "demo@example.com",
    name: "Demo User",
    user_type: "customer",
    email_verified: true,
    is_active: true,
  },
]

// Database service that handles MySQL only
export class DatabaseService {
  private static instance: DatabaseService
  private mysql = getMySQLPool()
  private useMockData = !this.mysql

  constructor() {
    // MySQL-only initialization
    if (this.useMockData) {
      console.log("[v0] DatabaseService initialized with mock data (MySQL not available)")
    } else {
      console.log("[v0] DatabaseService initialized with MySQL")
    }
  }

  static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService()
    }
    return DatabaseService.instance
  }

  // User management functions for MySQL authentication
  async createUser(userData: {
    email: string
    password_hash: string
    name: string
    user_type: string
    email_verified?: boolean
  }) {
    try {
      if (!this.mysql) {
        throw new Error("MySQL connection not available")
      }

      // --------------------------------------------------
      // FIX: Generate a proper UUID that matches your database schema
      const userId = uuidv4()
      // --------------------------------------------------

      const query = `
        INSERT INTO users (id, email, password_hash, name, user_type, email_verified, is_active)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `

      const params = [
        userId,
        userData.email,
        userData.password_hash,
        userData.name,
        userData.user_type,
        userData.email_verified || false,
        true,
      ]

      const result = await executeMySQLQuery(query, params)

      if (result.success) {
        return userId
      }

      throw new Error(result.error)
    } catch (error) {
      console.error("[v0] Create user error:", error)
      throw error
    }
  }

  async getUserByEmail(email: string) {
    try {
      if (this.useMockData) {
        // Return mock data when MySQL is not available
        const mockUser = mockUsers.find(user => user.email === email)
        if (mockUser) {
          console.log("[v0] Returning mock user data for:", email)
          return {
            ...mockUser,
            seller_id: null,
            shop_name: null,
            shop_description: null
          }
        }
        return null
      }

      if (!this.mysql) {
        console.warn("[v0] MySQL connection not available, returning null")
        return null
      }

      const query = `
        SELECT u.*, s.id as seller_id, s.shop_name, s.shop_description
        FROM users u
        LEFT JOIN sellers s ON u.id = s.user_id
        WHERE u.email = ? AND u.is_active = 1
      `

      const result = await executeMySQLQuery(query, [email])

      if (result.success && result.data.length > 0) {
        return result.data[0]
      }

      return null
    } catch (error) {
      console.error("[v0] Get user by email error:", error)
      return null
    }
  }

  async getUserById(userId: string) {
    try {
      const query = `
        SELECT u.*, s.id as seller_id, s.shop_name, s.shop_description
        FROM users u
        LEFT JOIN sellers s ON u.id = s.user_id
        WHERE u.id = ? AND u.is_active = 1
      `

      const result = await executeMySQLQuery(query, [userId])

      if (result.success && result.data.length > 0) {
        return result.data[0]
      }

      return null
    } catch (error) {
      console.error("[v0] Get user by ID error:", error)
      return null
    }
  }

  async createSeller(sellerData: {
    user_id: string
    shop_name: string
    description?: string
    is_verified?: boolean
  }) {
    try {
      const sellerId = `seller_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

      const query = `
        INSERT INTO sellers (id, user_id, shop_name, shop_description, is_verified, is_active)
        VALUES (?, ?, ?, ?, ?, ?)
      `

      const params = [
        sellerId,
        sellerData.user_id,
        sellerData.shop_name,
        sellerData.description || `Welcome to ${sellerData.shop_name}!`,
        sellerData.is_verified || false,
        true,
      ]

      const result = await executeMySQLQuery(query, params)

      if (result.success) {
        return sellerId
      }

      throw new Error(result.error)
    } catch (error) {
      console.error("[v0] Create seller error:", error)
      throw error
    }
  }

  async updateUserLastLogin(userId: string) {
    try {
      const query = `UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?`
      await executeMySQLQuery(query, [userId])
    } catch (error) {
      console.error("[v0] Update last login error:", error)
    }
  }

  // Product operations
  async createProduct(productData: any) {
    try {
      const query = `
        INSERT INTO products (id, seller_id, category_id, name, slug, description, 
        short_description, price, compare_price, sku, stock_quantity, images, 
        specifications, tags, is_featured, is_active)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `

      const params = [
        productData.id,
        productData.seller_id,
        productData.category_id,
        productData.name,
        productData.slug,
        productData.description,
        productData.short_description,
        productData.price,
        productData.compare_price,
        productData.sku,
        productData.stock_quantity,
        JSON.stringify(productData.images || []),
        JSON.stringify(productData.specifications || {}),
        JSON.stringify(productData.tags || []),
        productData.is_featured || false,
        productData.is_active !== false,
      ]

      const result = await executeMySQLQuery(query, params)

      if (result.success) {
        return { success: true, data: productData }
      }

      return result
    } catch (error) {
      console.error("[v0] Create product error:", error)
      return { success: false, error: error.message }
    }
  }

  async createProductWithTransaction(productData: any, sellerData?: any) {
    const connection = await this.mysql.getConnection()

    try {
      await connection.beginTransaction()

      // Ensure seller exists first
      if (sellerData) {
        const sellerQuery = `
          INSERT IGNORE INTO sellers (id, user_id, shop_name, shop_description, 
          business_email, is_verified, is_active)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `
        await connection.execute(sellerQuery, [
          sellerData.id,
          sellerData.user_id,
          sellerData.shop_name,
          sellerData.shop_description || "",
          sellerData.business_email,
          sellerData.is_verified || false,
          sellerData.is_active !== false,
        ])
      }

      // Insert product with ACID properties
      const productQuery = `
        INSERT INTO products (id, seller_id, category_id, name, slug, description, 
        short_description, price, compare_price, cost_price, sku, barcode, stock_quantity, 
        min_stock_level, weight, dimensions, images, specifications, tags, 
        meta_title, meta_description, is_featured, is_active)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `

      const productParams = [
        productData.id,
        productData.seller_id,
        productData.category_id || null,
        productData.name,
        productData.slug,
        productData.description,
        productData.short_description,
        productData.price,
        productData.compare_price || null,
        productData.cost_price || null,
        productData.sku,
        productData.barcode || null,
        productData.stock_quantity || 0,
        productData.min_stock_level || 5,
        productData.weight || null,
        productData.dimensions || null,
        JSON.stringify(productData.images || []),
        JSON.stringify(productData.specifications || {}),
        JSON.stringify(productData.tags || []),
        productData.meta_title || productData.name,
        productData.meta_description || productData.short_description,
        productData.is_featured || false,
        productData.is_active !== false,
      ]

      await connection.execute(productQuery, productParams)

      // Update seller product count
      const updateSellerQuery = `
        UPDATE sellers SET updated_at = CURRENT_TIMESTAMP 
        WHERE id = ?
      `
      await connection.execute(updateSellerQuery, [productData.seller_id])

      await connection.commit()

      return { success: true, data: productData }
    } catch (error) {
      await connection.rollback()
      console.error("[v0] Create product transaction error:", error)
      return { success: false, error: error.message }
    } finally {
      connection.release()
    }
  }

  async getProducts(filters: any = {}) {
    try {
      let query = `
        SELECT p.*, s.shop_name, c.name as category_name,
        (SELECT AVG(rating) FROM product_reviews WHERE product_id = p.id) as avg_rating,
        (SELECT COUNT(*) FROM product_reviews WHERE product_id = p.id) as review_count
        FROM products p
        LEFT JOIN sellers s ON p.seller_id = s.id
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.is_active = 1
      `

      const params = []

      if (filters.category_id) {
        query += " AND p.category_id = ?"
        params.push(filters.category_id)
      }

      if (filters.seller_id) {
        query += " AND p.seller_id = ?"
        params.push(filters.seller_id)
      }

      if (filters.search) {
        query += " AND MATCH(p.name, p.description, p.short_description) AGAINST(? IN NATURAL LANGUAGE MODE)"
        params.push(filters.search)
      }

      if (filters.min_price) {
        query += " AND p.price >= ?"
        params.push(filters.min_price)
      }

      if (filters.max_price) {
        query += " AND p.price <= ?"
        params.push(filters.max_price)
      }

      query += " ORDER BY p.created_at DESC"

      if (filters.limit) {
        query += " LIMIT ?"
        params.push(Number.parseInt(filters.limit))
      }

      const result = await executeMySQLQuery(query, params)
      return result
    } catch (error) {
      console.error("[v0] Get products error:", error)
      return { success: false, error: error.message }
    }
  }

  // Recommendation system
  async getRecommendations(userId: string, productId?: string, type = "personalized") {
    try {
      let query = `
        SELECT p.*, pr.score, pr.recommendation_type
        FROM product_recommendations pr
        JOIN products p ON pr.recommended_product_id = p.id
        WHERE pr.user_id = ? AND pr.recommendation_type = ?
      `

      const params = [userId, type]

      if (productId) {
        query += " AND pr.product_id = ?"
        params.push(productId)
      }

      query += " ORDER BY pr.score DESC LIMIT 10"

      const result = await executeMySQLQuery(query, params)
      return result
    } catch (error) {
      console.error("[v0] Get recommendations error:", error)
      return { success: false, error: error.message }
    }
  }

  // Track user activity for recommendations
  async trackUserActivity(userId: string, productId: string, activityType: string) {
    try {
      const query = `
        INSERT INTO user_activity (user_id, product_id, activity_type, session_id)
        VALUES (?, ?, ?, ?)
      `

      const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      const params = [userId, productId, activityType, sessionId]

      const result = await executeMySQLQuery(query, params)

      if (result.success) {
        await this.generateRecommendations(userId, productId, activityType)
      }

      return result
    } catch (error) {
      console.error("[v0] Track activity error:", error)
      return { success: false, error: error.message }
    }
  }

  // Generate recommendations based on user activity
  private async generateRecommendations(userId: string, productId: string, activityType: string) {
    try {
      const query = `
        SELECT DISTINCT p2.id, p2.name, p2.price
        FROM products p1
        JOIN products p2 ON p1.category_id = p2.category_id
        WHERE p1.id = ? AND p2.id != ? AND p2.is_active = 1
        ORDER BY RAND()
        LIMIT 5
      `

      const result = await executeMySQLQuery(query, [productId, productId])

      if (result.success && result.data.length > 0) {
        for (const product of result.data) {
          const insertQuery = `
            INSERT IGNORE INTO product_recommendations 
            (user_id, product_id, recommended_product_id, recommendation_type, score)
            VALUES (?, ?, ?, ?, ?)
          `

          const score = Math.random() * 0.5 + 0.5 // Random score between 0.5-1.0
          await executeMySQLQuery(insertQuery, [userId, productId, product.id, "similar", score])
        }
      }
    } catch (error) {
      console.error("[v0] Generate recommendations error:", error)
    }
  }

  async addToCart(userId: string, productId: string, quantity = 1) {
    const connection = await this.mysql.getConnection()

    try {
      await connection.beginTransaction()

      // Check product availability
      const [productRows] = await connection.execute(
        "SELECT stock_quantity, price, name FROM products WHERE id = ? AND is_active = 1",
        [productId],
      )

      if (!productRows.length) {
        throw new Error("Product not found or inactive")
      }

      const product = productRows[0]
      if (product.stock_quantity < quantity) {
        throw new Error("Insufficient stock")
      }

      // Add or update cart item
      const cartQuery = `
        INSERT INTO shopping_cart (user_id, product_id, quantity, updated_at)
        VALUES (?, ?, ?, CURRENT_TIMESTAMP)
        ON DUPLICATE KEY UPDATE 
        quantity = quantity + VALUES(quantity),
        updated_at = CURRENT_TIMESTAMP
      `

      await connection.execute(cartQuery, [userId, productId, quantity])

      // Track user activity
      await connection.execute("INSERT INTO user_activity (user_id, product_id, activity_type) VALUES (?, ?, ?)", [
        userId,
        productId,
        "add_to_cart",
      ])

      await connection.commit()

      return {
        success: true,
        data: {
          userId,
          productId,
          quantity,
          productName: product.name,
          price: product.price,
        },
      }
    } catch (error) {
      await connection.rollback()
      console.error("[v0] Add to cart error:", error)
      return { success: false, error: error.message }
    } finally {
      connection.release()
    }
  }

  async getCartItems(userId: string) {
    try {
      const query = `
        SELECT c.*, p.name, p.price, p.images, p.stock_quantity, p.short_description,
               s.shop_name, (p.price * c.quantity) as total_price
        FROM shopping_cart c
        JOIN products p ON c.product_id = p.id
        JOIN sellers s ON p.seller_id = s.id
        WHERE c.user_id = ? AND p.is_active = 1
        ORDER BY c.updated_at DESC
      `

      const result = await executeMySQLQuery(query, [userId])

      if (result.success) {
        // Parse images JSON for each item
        result.data = result.data.map((item) => ({
          ...item,
          images: typeof item.images === "string" ? JSON.parse(item.images) : item.images,
        }))
      }

      return result
    } catch (error) {
      console.error("[v0] Get cart items error:", error)
      return { success: false, error: error.message }
    }
  }

  async createOrder(orderData: any, orderItems: any[]) {
    const connection = await this.mysql.getConnection()

    try {
      await connection.beginTransaction()

      // Validate stock for all items
      for (const item of orderItems) {
        const [productRows] = await connection.execute(
          "SELECT stock_quantity, name FROM products WHERE id = ? FOR UPDATE",
          [item.product_id],
        )

        if (!productRows.length) {
          throw new Error(`Product ${item.product_id} not found`)
        }

        const product = productRows[0]
        if (product.stock_quantity < item.quantity) {
          throw new Error(`Insufficient stock for ${product.name}`)
        }
      }

      // Create order
      const orderQuery = `
        INSERT INTO orders (id, user_id, order_number, status, payment_status, 
        payment_method, subtotal, tax_amount, shipping_amount, discount_amount, 
        total_amount, currency, shipping_address, billing_address, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `

      await connection.execute(orderQuery, [
        orderData.id,
        orderData.user_id,
        orderData.order_number,
        orderData.status || "pending",
        orderData.payment_status || "pending",
        orderData.payment_method,
        orderData.subtotal,
        orderData.tax_amount || 0,
        orderData.shipping_amount || 0,
        orderData.discount_amount || 0,
        orderData.total_amount,
        orderData.currency || "USD",
        JSON.stringify(orderData.shipping_address),
        JSON.stringify(orderData.billing_address),
        orderData.notes || null,
      ])

      // Create order items and update stock
      for (const item of orderItems) {
        // Insert order item
        await connection.execute(
          `
          INSERT INTO order_items (order_id, product_id, seller_id, quantity, 
          unit_price, total_price, product_snapshot)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `,
          [
            orderData.id,
            item.product_id,
            item.seller_id,
            item.quantity,
            item.unit_price,
            item.total_price,
            JSON.stringify(item.product_snapshot),
          ],
        )

        // Update product stock
        await connection.execute("UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?", [
          item.quantity,
          item.product_id,
        ])

        // Track purchase activity
        await connection.execute("INSERT INTO user_activity (user_id, product_id, activity_type) VALUES (?, ?, ?)", [
          orderData.user_id,
          item.product_id,
          "purchase",
        ])
      }

      // Clear cart items for this user
      await connection.execute("DELETE FROM shopping_cart WHERE user_id = ?", [orderData.user_id])

      await connection.commit()

      return { success: true, data: { orderId: orderData.id, orderNumber: orderData.order_number } }
    } catch (error) {
      await connection.rollback()
      console.error("[v0] Create order error:", error)
      return { success: false, error: error.message }
    } finally {
      connection.release()
    }
  }

  async searchProducts(searchParams: any) {
    try {
      let query = `
        SELECT p.*, s.shop_name, c.name as category_name,
        COALESCE(AVG(pr.rating), 0) as avg_rating,
        COUNT(pr.id) as review_count,
        MATCH(p.name, p.description, p.short_description) AGAINST(? IN NATURAL LANGUAGE MODE) as relevance_score
        FROM products p
        LEFT JOIN sellers s ON p.seller_id = s.id
        LEFT JOIN categories c ON p.category_id = c.id
        LEFT JOIN product_reviews pr ON p.id = pr.product_id AND pr.is_approved = 1
        WHERE p.is_active = 1
      `

      const params = []

      if (searchParams.query) {
        query += " AND MATCH(p.name, p.description, p.short_description) AGAINST(? IN NATURAL LANGUAGE MODE)"
        params.push(searchParams.query, searchParams.query)
      } else {
        params.push("")
      }

      if (searchParams.category_id) {
        query += " AND p.category_id = ?"
        params.push(searchParams.category_id)
      }

      if (searchParams.min_price) {
        query += " AND p.price >= ?"
        params.push(searchParams.min_price)
      }

      if (searchParams.max_price) {
        query += " AND p.price <= ?"
        params.push(searchParams.max_price)
      }

      if (searchParams.min_rating) {
        query += " HAVING avg_rating >= ?"
        params.push(searchParams.min_rating)
      }

      query += " GROUP BY p.id"

      // Sorting
      switch (searchParams.sort) {
        case "price_low":
          query += " ORDER BY p.price ASC"
          break
        case "price_high":
          query += " ORDER BY p.price DESC"
          break
        case "rating":
          query += " ORDER BY avg_rating DESC, review_count DESC"
          break
        case "newest":
          query += " ORDER BY p.created_at DESC"
          break
        default:
          query += searchParams.query
            ? " ORDER BY relevance_score DESC, avg_rating DESC"
            : " ORDER BY p.created_at DESC"
      }

      if (searchParams.limit) {
        query += " LIMIT ?"
        params.push(Number.parseInt(searchParams.limit))
      }

      const result = await executeMySQLQuery(query, params)

      if (result.success) {
        // Parse JSON fields
        result.data = result.data.map((product) => ({
          ...product,
          images: typeof product.images === "string" ? JSON.parse(product.images) : product.images,
          specifications:
            typeof product.specifications === "string" ? JSON.parse(product.specifications) : product.specifications,
          tags: typeof product.tags === "string" ? JSON.parse(product.tags) : product.tags,
        }))
      }

      return result
    } catch (error) {
      console.error("[v0] Search products error:", error)
      return { success: false, error: error.message }
    }
  }
}

export const dbService = DatabaseService.getInstance()
