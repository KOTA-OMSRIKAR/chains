import { Header } from "@/components/header"
import { HotDeals } from "@/components/hot-deals"
import { ProductGrid } from "@/components/product-grid"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main>
        {/* Hero Section */}
        <section className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-16">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-5xl font-bold mb-4">Welcome to Trendify</h1>
            <p className="text-xl mb-8">Your one-stop destination for trending products and amazing deals.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/products">
                <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100">
                  Shop Now
                </Button>
              </Link>
              <Link href="/deals">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white text-white hover:bg-white hover:text-blue-600 bg-transparent"
                >
                  View Deals
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Hot Deals Section */}
        <HotDeals />

        {/* Featured Products */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Featured Products</h2>
              <p className="text-lg text-gray-600">Discover our most popular items</p>
            </div>
            <ProductGrid />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
