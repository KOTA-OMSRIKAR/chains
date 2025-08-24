import { Header } from "@/components/header"
import { OrdersPage } from "@/components/orders-page"
import { Footer } from "@/components/footer"

export default function Orders() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <OrdersPage />
      <Footer />
    </div>
  )
}
