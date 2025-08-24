import { Suspense } from "react"
import { Header } from "@/components/header"
import { ProductsPage } from "@/components/products-page"
import { Footer } from "@/components/footer"

function ProductsPageWrapper() {
  return (
    <Suspense
      fallback={
        <main className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold text-center mb-8">Our Products</h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-gray-200 animate-pulse rounded-lg h-80"></div>
            ))}
          </div>
        </main>
      }
    >
      <ProductsPage />
    </Suspense>
  )
}

export default function Products() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <ProductsPageWrapper />
      <Footer />
    </div>
  )
}
