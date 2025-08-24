import { Header } from "@/components/header"
import { AccountPage } from "@/components/account-page"
import { Footer } from "@/components/footer"

export default function Account() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <AccountPage />
      <Footer />
    </div>
  )
}
