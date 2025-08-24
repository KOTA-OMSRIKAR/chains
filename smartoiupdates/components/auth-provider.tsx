"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
interface User {
  [x: string]: any
  id: string
  email: string
  name: string
  user_type: string
  seller_id?: string
  shop_name?: string
  email_verified: boolean
  created_at: string
  updated_at: string
}

interface AuthContextType {
  user: User | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, userData: any) => Promise<void>
  signOut: () => Promise<void>
  signInWithOtp: (email: string) => Promise<void>
  verifyOtp: (email: string, token: string) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkAuthSession()
  }, [])

  const checkAuthSession = async () => {
    try {
      // Check for existing auth token
      const response = await fetch("/api/auth/me", {
        credentials: "include",
      })

      if (response.ok) {
        const { user: userData } = await response.json()
        setUser(userData)
      } else {
        // Check for demo user in localStorage as fallback
        const savedUser = localStorage.getItem("demo_user")
        if (savedUser) {
          try {
            const parsedUser = JSON.parse(savedUser)
            setUser(parsedUser)
          } catch (error) {
            console.error("Error parsing saved user:", error)
            localStorage.removeItem("demo_user")
          }
        }
      }
    } catch (error) {
      console.error("Auth session check error:", error)
    } finally {
      setLoading(false)
    }
  }

  const signInWithOtp = async (email: string) => {
    try {
      const response = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      })

      if (!response.ok) {
        const { error } = await response.json()
        throw new Error(error)
      }
    } catch (error) {
      throw error
    }
  }

  const verifyOtp = async (email: string, token: string) => {
    try {
      const response = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, token }),
        credentials: "include",
      })

      if (!response.ok) {
        const { error } = await response.json()
        throw new Error(error)
      }

      const { user: userData } = await response.json()
      setUser(userData)
    } catch (error) {
      throw error
    }
  }

  const signIn = async (email: string, password: string) => {
    try {
      const response = await fetch("/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        credentials: "include",
      })

      if (!response.ok) {
        const { error } = await response.json()
        throw new Error(error)
      }

      const { user: userData } = await response.json()
      setUser(userData)

      // Also save to localStorage for persistence
      localStorage.setItem("auth_user", JSON.stringify(userData))
    } catch (error) {
      throw error
    }
  }

  const signUp = async (email: string, password: string, userData: any) => {
    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          name: userData.name,
          userType: userData.user_type,
          shopName: userData.shop_name,
        }),
        credentials: "include",
      })

      if (!response.ok) {
        const { error } = await response.json()
        throw new Error(error)
      }

      const { user: newUser } = await response.json()
      setUser(newUser)

      // Also save to localStorage for persistence
      localStorage.setItem("auth_user", JSON.stringify(newUser))
    } catch (error) {
      throw error
    }
  }

  const signOut = async () => {
    try {
      await fetch("/api/auth/signout", {
        method: "POST",
        credentials: "include",
      })
    } catch (error) {
      console.error("Sign out error:", error)
    } finally {
      setUser(null)
      localStorage.removeItem("auth_user")
      localStorage.removeItem("demo_user")
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signIn,
        signUp,
        signOut,
        signInWithOtp,
        verifyOtp,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
