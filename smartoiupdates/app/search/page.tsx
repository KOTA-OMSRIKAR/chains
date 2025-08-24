"use client"

import { Suspense } from "react"
import { AdvancedSearch } from "@/components/advanced-search"

function SearchPageContent() {
  return (
    <main className="container mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Advanced Search</h1>
        <p className="text-gray-600">Find exactly what you're looking for with powerful search filters</p>
      </div>

      <AdvancedSearch />

      <div className="mt-12 text-center">
        <h2 className="text-xl font-semibold mb-4">Search Tips</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-gray-600">
          <div>
            <h3 className="font-medium mb-2">Use Quotes</h3>
            <p>Search for exact phrases by using quotes: "gaming chair"</p>
          </div>
          <div>
            <h3 className="font-medium mb-2">Voice Search</h3>
            <p>Click the microphone icon to search using your voice</p>
          </div>
          <div>
            <h3 className="font-medium mb-2">Advanced Filters</h3>
            <p>Use filters to narrow down results by price, brand, rating, and more</p>
          </div>
        </div>
      </div>
    </main>
  )
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SearchPageContent />
    </Suspense>
  )
}
