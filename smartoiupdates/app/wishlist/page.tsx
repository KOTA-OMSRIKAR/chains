import { Header } from "@/components/header"
import { WishlistPage } from "@/components/wishlist-page"
import { Footer } from "@/components/footer"

export default function Wishlist() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <WishlistPage />
      <Footer />
    </div>
  )
}
