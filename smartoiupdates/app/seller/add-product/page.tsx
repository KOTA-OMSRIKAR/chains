import { Header } from "@/components/header"
import { AddProductForm } from "@/components/add-product-form"
import { Footer } from "@/components/footer"

export default function AddProductPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <AddProductForm />
      <Footer />
    </div>
  )
}
