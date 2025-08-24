import { Header } from "@/components/header"
import { CartPage } from "@/components/cart-page"
import { Footer } from "@/components/footer"

export default function Cart() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <CartPage />
      <Footer />
    </div>
  )
}
