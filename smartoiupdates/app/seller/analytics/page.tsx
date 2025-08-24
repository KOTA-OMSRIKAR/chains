import { Header } from "@/components/header"
import { SellerAnalytics } from "@/components/seller-analytics"
import { Footer } from "@/components/footer"

export default function SellerAnalyticsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <SellerAnalytics />
      <Footer />
    </div>
  )
}
