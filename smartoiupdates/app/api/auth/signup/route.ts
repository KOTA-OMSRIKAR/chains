import { type NextRequest, NextResponse } from "next/server"
import { DatabaseService } from "@/lib/database-service"
import { EmailService } from "@/lib/email-service"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

export async function POST(request: NextRequest) {
  try {
    const { email, password, name, userType, shopName } = await request.json()

    if (!email || !password || !name || !userType) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 })
    }

    const db = DatabaseService.getInstance()

    // Check if user already exists
    const existingUser = await db.getUserByEmail(email)

    if (existingUser) {
      return NextResponse.json({ error: "User already exists with this email" }, { status: 409 })
    }

    // Hash password
    const saltRounds = 12
    const passwordHash = await bcrypt.hash(password, saltRounds)

    // Create user in MySQL database
    const userId = await db.createUser({
      email,
      password_hash: passwordHash,
      name,
      user_type: userType,
      email_verified: false,
    })

    // If seller, create seller profile
    if (userType === "seller" && shopName) {
      await db.createSeller({
        user_id: userId,
        shop_name: shopName,
        description: `Welcome to ${shopName}!`,
        is_verified: false,
      })
    }

    try {
      const welcomeEmail = EmailService.generateWelcomeEmail(email, name)
      const emailSent = await EmailService.sendEmail(welcomeEmail)

      if (emailSent) {
        console.log(`✅ Welcome email sent to ${email}`)
      } else {
        console.log(`⚠️ Welcome email failed for ${email} - continuing with signup`)
      }
    } catch (emailError) {
      console.error("Welcome email error:", emailError)
      // Don't fail signup if email fails
    }

    // Create JWT token
    const token = jwt.sign(
      {
        userId,
        email,
        userType,
      },
      JWT_SECRET,
      { expiresIn: "7d" },
    )

    const response = NextResponse.json({
      user: {
        id: userId,
        email,
        name,
        user_type: userType,
        email_verified: false,
      },
      token,
    })

    // Set HTTP-only cookie
    response.cookies.set("auth-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, // 7 days
    })

    return response
  } catch (error) {
    console.error("Sign up error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
