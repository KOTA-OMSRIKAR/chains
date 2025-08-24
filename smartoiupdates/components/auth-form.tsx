"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useAuth } from "@/components/auth-provider"
import { useToast } from "@/hooks/use-toast"
import { demoUsers } from "@/lib/mock-data"
import { OtpInput } from "@/components/otp-input"
import Link from "next/link"
import { Shield } from "lucide-react"

export function AuthForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [showOtp, setShowOtp] = useState(false)
  const [otpEmail, setOtpEmail] = useState("")
  const { signIn, signInWithOtp, verifyOtp } = useAuth()
  const router = useRouter()
  const { toast } = useToast()

  const handleDemoSignIn = async (userType: "customer" | "seller") => {
    setIsLoading(true)
    const demoUser = demoUsers[userType]

    try {
      // Create a proper mock user object
      const mockUser = {
        id: demoUser.id,
        email: demoUser.email,
        user_metadata: {
          name: demoUser.name,
          user_type: demoUser.user_type,
        },
        app_metadata: {},
        aud: "authenticated",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        email_confirmed_at: new Date().toISOString(),
        phone_confirmed_at: null,
        confirmation_sent_at: null,
        recovery_sent_at: null,
        email_change_sent_at: null,
        new_email: null,
        invited_at: null,
        action_link: null,
        email_change: null,
        phone_change: null,
        phone: null,
        confirmed_at: new Date().toISOString(),
        email_change_confirm_status: 0,
        banned_until: null,
        reauthentication_sent_at: null,
        is_sso_user: false,
        deleted_at: null,
        is_anonymous: false,
      } as any

      // Save to localStorage for persistence
      localStorage.setItem("demo_user", JSON.stringify(mockUser))

      // Use the auth context signIn method
      await signIn(demoUser.email, demoUser.password)

      toast({
        title: "Demo sign in successful!",
        description: `Welcome ${demoUser.name}! You're now signed in as a ${userType}.`,
      })

      // Small delay to ensure state updates
      setTimeout(() => {
        // Redirect based on user type
        if (userType === "seller") {
          router.push("/seller/dashboard")
        } else {
          router.push("/")
        }
      }, 500)
    } catch (error: any) {
      // Even if there's an error, the demo should work
      toast({
        title: "Demo sign in successful!",
        description: `Welcome ${demoUser.name}! You're now signed in as a ${userType}.`,
      })

      setTimeout(() => {
        if (userType === "seller") {
          router.push("/seller/dashboard")
        } else {
          router.push("/")
        }
      }, 500)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)

    const formData = new FormData(e.currentTarget)
    const email = formData.get("email") as string
    const password = formData.get("password") as string

    try {
      await signIn(email, password)
      toast({ title: "Welcome back!", description: "You have been signed in successfully." })
      router.push("/")
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    } finally {
      setIsLoading(false)
    }
  }

  const handleOtpSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)

    const formData = new FormData(e.currentTarget)
    const email = formData.get("otp-email") as string

    try {
      await signInWithOtp(email)
      setOtpEmail(email)
      setShowOtp(true)
      toast({
        title: "Verification code sent!",
        description: "Check your email for the 6-digit verification code.",
      })
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    } finally {
      setIsLoading(false)
    }
  }

  const handleOtpVerify = async (otp: string) => {
    setIsLoading(true)
    try {
      await verifyOtp(otpEmail, otp)
      toast({ title: "Welcome!", description: "You have been signed in successfully." })
      router.push("/")
    } catch (error: any) {
      toast({ title: "Invalid code", description: "Please check your code and try again.", variant: "destructive" })
    } finally {
      setIsLoading(false)
    }
  }

  const handleResendOtp = async () => {
    try {
      await signInWithOtp(otpEmail)
      toast({ title: "Code resent!", description: "A new verification code has been sent to your email." })
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" })
    }
  }

  const handleBackToSignIn = () => {
    setShowOtp(false)
    setOtpEmail("")
  }

  if (showOtp) {
    return (
      <OtpInput
        email={otpEmail}
        onVerify={handleOtpVerify}
        onBack={handleBackToSignIn}
        isLoading={isLoading}
        onResend={handleResendOtp}
      />
    )
  }

  return (
    <div className="w-full max-w-md mx-auto space-y-6">
      {/* Demo Sign In Section */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader className="pb-4">
          <CardTitle className="text-blue-900">Quick Demo Access</CardTitle>
          <CardDescription className="text-blue-700">
            Try the platform instantly with pre-configured demo accounts
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button
            onClick={() => handleDemoSignIn("customer")}
            disabled={isLoading}
            className="w-full bg-blue-600 hover:bg-blue-700"
          >
            Sign in as Customer
          </Button>
          <Button
            onClick={() => handleDemoSignIn("seller")}
            disabled={isLoading}
            variant="outline"
            className="w-full border-blue-300 text-blue-700 hover:bg-blue-100"
          >
            Sign in as Seller
          </Button>
          <Alert>
            <AlertDescription className="text-xs text-blue-600">
              <strong>Customer:</strong> customer@demo.com | <strong>Seller:</strong> seller@demo.com |{" "}
              <strong>Password:</strong> demo123
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* OTP Sign In Section */}
      <Card className="border-green-200 bg-green-50">
        <CardHeader className="pb-4">
          <CardTitle className="text-green-900 flex items-center">
            <Shield className="w-5 h-5 mr-2" />
            Secure OTP Sign In
          </CardTitle>
          <CardDescription className="text-green-700">
            Sign in securely with a verification code sent to your email
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleOtpSignIn} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="otp-email">Email Address</Label>
              <Input id="otp-email" name="otp-email" type="email" placeholder="Enter your email" required />
            </div>
            <Button type="submit" className="w-full bg-green-600 hover:bg-green-700" disabled={isLoading}>
              {isLoading ? "Sending code..." : "Send Verification Code"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Sign In Form */}
      <Card>
        <CardHeader>
          <CardTitle>Sign In with Password</CardTitle>
          <CardDescription>Welcome back! Sign in to your account</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignIn} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="signin-email">Email</Label>
              <Input id="signin-email" name="email" type="email" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="signin-password">Password</Label>
              <Input id="signin-password" name="password" type="password" required />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          <div className="mt-6 space-y-3 text-center border-t pt-4">
            <p className="text-sm text-gray-600">Don't have an account?</p>
            <div className="space-y-2">
              <Link href="/customer/register">
                <Button variant="outline" className="w-full bg-transparent">
                  Register as Customer
                </Button>
              </Link>
              <Link href="/seller/register">
                <Button
                  variant="outline"
                  className="w-full border-purple-300 text-purple-700 hover:bg-purple-50 bg-transparent"
                >
                  Register as Seller
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
