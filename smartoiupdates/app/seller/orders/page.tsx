import { Header } from "@/components/header"
import { SellerOrders } from "@/components/seller-orders"
import { Footer } from "@/components/footer"

export default function SellerOrdersPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <SellerOrders />
      <Footer />
    </div>
  )
}
