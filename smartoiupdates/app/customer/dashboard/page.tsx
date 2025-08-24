import { Header } from "@/components/header"
import { CustomerDashboard } from "@/components/customer-dashboard"
import { Footer } from "@/components/footer"

export default function CustomerDashboardPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <CustomerDashboard />
      <Footer />
    </div>
  )
}
