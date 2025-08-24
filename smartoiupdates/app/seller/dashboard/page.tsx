import { Header } from "@/components/header"
import { SellerDashboard } from "@/components/seller-dashboard"
import { Footer } from "@/components/footer"

export default function SellerDashboardPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <SellerDashboard />
      <Footer />
    </div>
  )
}
