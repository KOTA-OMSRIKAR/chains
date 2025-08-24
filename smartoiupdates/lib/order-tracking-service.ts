import { DatabaseService } from "./database-service"
import { EmailService } from "./email-service"

export interface OrderStatusUpdate {
  orderId: string
  status: string
  message: string
  notes?: string
  updatedBy?: string
  location?: string
  estimatedDelivery?: string
  trackingNumber?: string
  carrier?: string
  trackingUrl?: string
}

export interface TrackingHistory {
  id: number
  status: string
  message: string
  notes?: string
  location?: string
  estimatedDelivery?: string
  createdAt: string
}

export class OrderTrackingService {
  private static instance: OrderTrackingService
  private db: DatabaseService

  private constructor() {
    this.db = DatabaseService.getInstance()
  }

  static getInstance(): OrderTrackingService {
    if (!OrderTrackingService.instance) {
      OrderTrackingService.instance = new OrderTrackingService()
    }
    return OrderTrackingService.instance
  }

  async updateOrderStatus(update: OrderStatusUpdate): Promise<{ success: boolean; error?: string }> {
    try {
      // Start transaction
      await this.db.executeMySQLQuery("START TRANSACTION", [])

      // Update main order record
      let updateOrderQuery = `
        UPDATE orders 
        SET status = ?, updated_at = CURRENT_TIMESTAMP
      `
      const updateParams: any[] = [update.status]

      if (update.trackingNumber) {
        updateOrderQuery += ", tracking_number = ?"
        updateParams.push(update.trackingNumber)
      }

      if (update.carrier) {
        updateOrderQuery += ", carrier = ?"
        updateParams.push(update.carrier)
      }

      if (update.trackingUrl) {
        updateOrderQuery += ", tracking_url = ?"
        updateParams.push(update.trackingUrl)
      }

      if (update.estimatedDelivery) {
        updateOrderQuery += ", estimated_delivery = ?"
        updateParams.push(update.estimatedDelivery)
      }

      if (update.status === "shipped") {
        updateOrderQuery += ", shipped_at = CURRENT_TIMESTAMP"
      } else if (update.status === "delivered") {
        updateOrderQuery += ", delivered_at = CURRENT_TIMESTAMP"
      }

      updateOrderQuery += " WHERE id = ?"
      updateParams.push(update.orderId)

      const orderResult = await this.db.executeMySQLQuery(updateOrderQuery, updateParams)

      if (!orderResult.success) {
        await this.db.executeMySQLQuery("ROLLBACK", [])
        return { success: false, error: "Failed to update order" }
      }

      // Add to status history
      const historyQuery = `
        INSERT INTO order_status_history (order_id, status, message, notes, updated_by, location, estimated_delivery)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `
      const historyParams = [
        update.orderId,
        update.status,
        update.message,
        update.notes || null,
        update.updatedBy || null,
        update.location || null,
        update.estimatedDelivery || null,
      ]

      const historyResult = await this.db.executeMySQLQuery(historyQuery, historyParams)

      if (!historyResult.success) {
        await this.db.executeMySQLQuery("ROLLBACK", [])
        return { success: false, error: "Failed to add status history" }
      }

      // Get order and user details for email notification
      const orderDetailsQuery = `
        SELECT o.*, u.email, u.name 
        FROM orders o 
        JOIN users u ON o.user_id = u.id 
        WHERE o.id = ?
      `
      const orderDetailsResult = await this.db.executeMySQLQuery(orderDetailsQuery, [update.orderId])

      if (orderDetailsResult.success && orderDetailsResult.data.length > 0) {
        const order = orderDetailsResult.data[0]

        // Send status update email
        try {
          const statusEmail = EmailService.generateOrderStatusEmail(
            order.email,
            order.name,
            update.orderId,
            update.status,
            update.message,
            update.trackingNumber,
          )

          await EmailService.sendEmail(statusEmail)
          console.log(`✅ Status update email sent for order ${update.orderId}`)
        } catch (emailError) {
          console.error("Failed to send status update email:", emailError)
          // Don't fail the status update if email fails
        }
      }

      await this.db.executeMySQLQuery("COMMIT", [])
      return { success: true }
    } catch (error) {
      await this.db.executeMySQLQuery("ROLLBACK", [])
      console.error("Order status update error:", error)
      return { success: false, error: "Internal server error" }
    }
  }

  async getOrderTrackingHistory(
    orderId: string,
  ): Promise<{ success: boolean; data?: TrackingHistory[]; error?: string }> {
    try {
      const query = `
        SELECT id, status, message, notes, location, estimated_delivery, created_at
        FROM order_status_history 
        WHERE order_id = ? 
        ORDER BY created_at ASC
      `

      const result = await this.db.executeMySQLQuery(query, [orderId])

      if (result.success) {
        return {
          success: true,
          data: result.data.map((row: any) => ({
            id: row.id,
            status: row.status,
            message: row.message,
            notes: row.notes,
            location: row.location,
            estimatedDelivery: row.estimated_delivery,
            createdAt: row.created_at,
          })),
        }
      }

      return { success: false, error: "Failed to fetch tracking history" }
    } catch (error) {
      console.error("Get tracking history error:", error)
      return { success: false, error: "Internal server error" }
    }
  }

  async simulateOrderProgress(orderId: string, userEmail: string, userName: string): Promise<void> {
    const progressSteps = [
      {
        status: "confirmed",
        message: "Order confirmed and payment processed",
        delay: 2 * 60 * 1000, // 2 minutes
        location: "Processing Center",
      },
      {
        status: "processing",
        message: "Order is being prepared for shipment",
        delay: 5 * 60 * 1000, // 5 minutes
        location: "Fulfillment Center",
      },
      {
        status: "packed",
        message: "Order has been packed and ready for pickup",
        delay: 3 * 60 * 1000, // 3 minutes
        location: "Fulfillment Center",
      },
      {
        status: "shipped",
        message: "Order has been shipped and is on its way",
        delay: 2 * 60 * 1000, // 2 minutes
        location: "Distribution Hub",
        trackingNumber: `TRK${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        carrier: "FedEx",
        estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days
      },
      {
        status: "out_for_delivery",
        message: "Package is out for delivery",
        delay: 4 * 60 * 1000, // 4 minutes
        location: "Local Delivery Hub",
      },
      {
        status: "delivered",
        message: "Package has been delivered successfully",
        delay: 2 * 60 * 1000, // 2 minutes
        location: "Customer Address",
      },
    ]

    // Execute each step with delays
    for (const step of progressSteps) {
      setTimeout(async () => {
        await this.updateOrderStatus({
          orderId,
          status: step.status,
          message: step.message,
          location: step.location,
          trackingNumber: step.trackingNumber,
          carrier: step.carrier,
          estimatedDelivery: step.estimatedDelivery,
          updatedBy: "system",
        })
      }, step.delay)
    }
  }

  async getOrderStatusStats(sellerId?: string): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      let query = `
        SELECT 
          status,
          COUNT(*) as count,
          SUM(total_amount) as total_value
        FROM orders
      `
      const params: any[] = []

      if (sellerId) {
        query += ` 
          JOIN order_items oi ON orders.id = oi.order_id
          JOIN sellers s ON oi.seller_id = s.id
          WHERE s.user_id = ?
        `
        params.push(sellerId)
      }

      query += " GROUP BY status ORDER BY count DESC"

      const result = await this.db.executeMySQLQuery(query, params)

      if (result.success) {
        return { success: true, data: result.data }
      }

      return { success: false, error: "Failed to fetch order statistics" }
    } catch (error) {
      console.error("Get order stats error:", error)
      return { success: false, error: "Internal server error" }
    }
  }
}
