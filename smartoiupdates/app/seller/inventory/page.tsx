import { Header } from "@/components/header"
import { SellerInventory } from "@/components/seller-inventory"
import { Footer } from "@/components/footer"

export default function SellerInventoryPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <SellerInventory />
      <Footer />
    </div>
  )
}
