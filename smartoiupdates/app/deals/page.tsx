import { Header } from "@/components/header"
import { DealsPage } from "@/components/deals-page"
import { Footer } from "@/components/footer"

export default function Deals() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <DealsPage />
      <Footer />
    </div>
  )
}
