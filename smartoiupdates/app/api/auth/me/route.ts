import { type NextRequest, NextResponse } from "next/server"
import { DatabaseService } from "@/lib/database-service"
import jwt from "jsonwebtoken"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "No authentication token" }, { status: 401 })
    }

    // Verify JWT token
    const decoded = jwt.verify(token, JWT_SECRET) as any

    const db = DatabaseService.getInstance()
    
    // Check if database service is available
    if (!db) {
      console.warn("[v0] Database service not available, returning mock user data")
      // Return mock user data for demo purposes
      return NextResponse.json({ 
        user: {
          id: "user_1",
          email: "demo@example.com",
          name: "Demo User",
          user_type: "customer",
          email_verified: true,
          is_active: true
        }
      })
    }

    const user = await db.getUserById(decoded.userId)

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Remove password from response
    const { password_hash, ...userWithoutPassword } = user

    return NextResponse.json({ user: userWithoutPassword })
  } catch (error) {
    console.error("Get user error:", error)
    return NextResponse.json({ error: "Invalid token" }, { status: 401 })
  }
}
