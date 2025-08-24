"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { Search, Filter, X, Mic, MicOff, History, TrendingUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Slider } from "@/components/ui/slider"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"

interface SearchFilters {
  query: string
  category: string
  minPrice: number
  maxPrice: number
  rating: number
  inStock: boolean
  freeShipping: boolean
  brands: string[]
  sortBy: string
  sortOrder: "asc" | "desc"
}

interface SearchSuggestion {
  id: string
  text: string
  type: "product" | "category" | "brand"
  count?: number
}

export function AdvancedSearch() {
  const [filters, setFilters] = useState<SearchFilters>({
    query: "",
    category: "all",
    minPrice: 0,
    maxPrice: 1000,
    rating: 0,
    inStock: false,
    freeShipping: false,
    brands: [],
    sortBy: "relevance",
    sortOrder: "desc",
  })

  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([])
  const [searchHistory, setSearchHistory] = useState<string[]>([])
  const [isListening, setIsListening] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [recentSearches, setRecentSearches] = useState<string[]>([])
  const [trendingSearches] = useState<string[]>([
    "iPhone 15",
    "Gaming Chair",
    "Wireless Headphones",
    "Smart Watch",
    "Laptop Stand",
  ])

  const router = useRouter()
  const { toast } = useToast()
  const recognitionRef = useRef<any>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    // Load search history from localStorage
    const history = JSON.parse(localStorage.getItem("searchHistory") || "[]")
    setSearchHistory(history)
    setRecentSearches(history.slice(0, 5))
  }, [])

  useEffect(() => {
    if (typeof window !== "undefined" && "webkitSpeechRecognition" in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition
      recognitionRef.current = new SpeechRecognition()
      recognitionRef.current.continuous = false
      recognitionRef.current.interimResults = false
      recognitionRef.current.lang = "en-US"

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript
        setFilters((prev) => ({ ...prev, query: transcript }))
        setIsListening(false)
        toast({ title: "Voice search", description: `Searching for: ${transcript}` })
      }

      recognitionRef.current.onerror = () => {
        setIsListening(false)
        toast({ title: "Voice search error", description: "Could not recognize speech", variant: "destructive" })
      }

      recognitionRef.current.onend = () => {
        setIsListening(false)
      }
    }
  }, [])

  useEffect(() => {
    if (filters.query.length > 1) {
      const mockSuggestions: SearchSuggestion[] = [
        { id: "1", text: `${filters.query} phone`, type: "product", count: 45 },
        { id: "2", text: `${filters.query} case`, type: "product", count: 23 },
        { id: "3", text: `${filters.query} accessories`, type: "category", count: 67 },
        { id: "4", text: `${filters.query} wireless`, type: "product", count: 34 },
        { id: "5", text: `${filters.query} pro`, type: "product", count: 12 },
      ]
      setSuggestions(mockSuggestions)
    } else {
      setSuggestions([])
    }
  }, [filters.query])

  const handleSearch = (searchQuery?: string) => {
    const query = searchQuery || filters.query
    if (!query.trim()) return

    const newHistory = [query, ...searchHistory.filter((h) => h !== query)].slice(0, 10)
    setSearchHistory(newHistory)
    setRecentSearches(newHistory.slice(0, 5))
    localStorage.setItem("searchHistory", JSON.stringify(newHistory))

    const searchParams = new URLSearchParams()
    searchParams.set("search", query)
    if (filters.category !== "all") searchParams.set("category", filters.category)
    if (filters.minPrice > 0) searchParams.set("min_price", filters.minPrice.toString())
    if (filters.maxPrice < 1000) searchParams.set("max_price", filters.maxPrice.toString())
    if (filters.rating > 0) searchParams.set("rating", filters.rating.toString())
    if (filters.inStock) searchParams.set("in_stock", "true")
    if (filters.freeShipping) searchParams.set("free_shipping", "true")
    if (filters.brands.length > 0) searchParams.set("brands", filters.brands.join(","))
    searchParams.set("sort", filters.sortBy)
    searchParams.set("order", filters.sortOrder)

    router.push(`/products?${searchParams.toString()}`)
  }

  const startVoiceSearch = () => {
    if (recognitionRef.current && !isListening) {
      setIsListening(true)
      recognitionRef.current.start()
    }
  }

  const stopVoiceSearch = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop()
      setIsListening(false)
    }
  }

  const clearFilters = () => {
    setFilters({
      query: "",
      category: "all",
      minPrice: 0,
      maxPrice: 1000,
      rating: 0,
      inStock: false,
      freeShipping: false,
      brands: [],
      sortBy: "relevance",
      sortOrder: "desc",
    })
  }

  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    setFilters((prev) => ({ ...prev, query: suggestion.text }))
    setSuggestions([])
    handleSearch(suggestion.text)
  }

  const brands = ["Apple", "Samsung", "Sony", "Nike", "Adidas", "Canon", "Dell", "HP"]

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Main Search Bar */}
      <div className="relative">
        <div className="flex items-center space-x-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <Input
              ref={inputRef}
              type="text"
              placeholder="Search for products, brands, categories..."
              value={filters.query}
              onChange={(e) => setFilters((prev) => ({ ...prev, query: e.target.value }))}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="pl-10 pr-20 h-12 text-lg"
            />

            {/* Voice Search Button */}
            <div className="absolute right-12 top-1/2 transform -translate-y-1/2">
              {typeof window !== "undefined" && "webkitSpeechRecognition" in window && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={isListening ? stopVoiceSearch : startVoiceSearch}
                  className={`h-8 w-8 p-0 ${isListening ? "text-red-500" : "text-gray-400"}`}
                >
                  {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </Button>
              )}
            </div>

            {/* Clear Button */}
            {filters.query && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setFilters((prev) => ({ ...prev, query: "" }))}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0 text-gray-400"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          <Button onClick={() => handleSearch()} size="lg" className="h-12 px-8">
            Search
          </Button>

          <Dialog open={showFilters} onOpenChange={setShowFilters}>
            <DialogTrigger asChild>
              <Button variant="outline" size="lg" className="h-12 bg-transparent">
                <Filter className="h-4 w-4 mr-2" />
                Filters
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Advanced Search Filters</DialogTitle>
              </DialogHeader>

              <div className="space-y-6">
                {/* Category Filter */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Category</label>
                  <Select
                    value={filters.category}
                    onValueChange={(value) => setFilters((prev) => ({ ...prev, category: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      <SelectItem value="electronics">Electronics</SelectItem>
                      <SelectItem value="clothing">Clothing</SelectItem>
                      <SelectItem value="home">Home & Garden</SelectItem>
                      <SelectItem value="sports">Sports</SelectItem>
                      <SelectItem value="books">Books</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Price Range */}
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Price Range: ${filters.minPrice} - ${filters.maxPrice}
                  </label>
                  <div className="px-2">
                    <Slider
                      value={[filters.minPrice, filters.maxPrice]}
                      onValueChange={([min, max]) => setFilters((prev) => ({ ...prev, minPrice: min, maxPrice: max }))}
                      max={1000}
                      min={0}
                      step={10}
                      className="w-full"
                    />
                  </div>
                </div>

                {/* Rating Filter */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Minimum Rating</label>
                  <Select
                    value={filters.rating.toString()}
                    onValueChange={(value) => setFilters((prev) => ({ ...prev, rating: Number.parseInt(value) }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">Any Rating</SelectItem>
                      <SelectItem value="1">1+ Stars</SelectItem>
                      <SelectItem value="2">2+ Stars</SelectItem>
                      <SelectItem value="3">3+ Stars</SelectItem>
                      <SelectItem value="4">4+ Stars</SelectItem>
                      <SelectItem value="5">5 Stars Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Brands */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Brands</label>
                  <div className="grid grid-cols-2 gap-2">
                    {brands.map((brand) => (
                      <div key={brand} className="flex items-center space-x-2">
                        <Checkbox
                          id={brand}
                          checked={filters.brands.includes(brand)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setFilters((prev) => ({ ...prev, brands: [...prev.brands, brand] }))
                            } else {
                              setFilters((prev) => ({ ...prev, brands: prev.brands.filter((b) => b !== brand) }))
                            }
                          }}
                        />
                        <label htmlFor={brand} className="text-sm">
                          {brand}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Additional Filters */}
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="inStock"
                      checked={filters.inStock}
                      onCheckedChange={(checked) => setFilters((prev) => ({ ...prev, inStock: !!checked }))}
                    />
                    <label htmlFor="inStock" className="text-sm">
                      In Stock Only
                    </label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="freeShipping"
                      checked={filters.freeShipping}
                      onCheckedChange={(checked) => setFilters((prev) => ({ ...prev, freeShipping: !!checked }))}
                    />
                    <label htmlFor="freeShipping" className="text-sm">
                      Free Shipping
                    </label>
                  </div>
                </div>

                {/* Sort Options */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Sort By</label>
                    <Select
                      value={filters.sortBy}
                      onValueChange={(value) => setFilters((prev) => ({ ...prev, sortBy: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="relevance">Relevance</SelectItem>
                        <SelectItem value="price">Price</SelectItem>
                        <SelectItem value="rating">Rating</SelectItem>
                        <SelectItem value="newest">Newest</SelectItem>
                        <SelectItem value="popularity">Popularity</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">Order</label>
                    <Select
                      value={filters.sortOrder}
                      onValueChange={(value: "asc" | "desc") => setFilters((prev) => ({ ...prev, sortOrder: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="desc">High to Low</SelectItem>
                        <SelectItem value="asc">Low to High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex justify-between pt-4">
                  <Button variant="outline" onClick={clearFilters}>
                    Clear All Filters
                  </Button>
                  <Button
                    onClick={() => {
                      handleSearch()
                      setShowFilters(false)
                    }}
                  >
                    Apply Filters
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Search Suggestions */}
        {suggestions.length > 0 && (
          <Card className="absolute top-full left-0 right-0 mt-1 z-50 shadow-lg">
            <CardContent className="p-2">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion.id}
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded flex items-center justify-between"
                >
                  <div className="flex items-center space-x-2">
                    <Search className="h-4 w-4 text-gray-400" />
                    <span>{suggestion.text}</span>
                    <Badge variant="secondary" className="text-xs">
                      {suggestion.type}
                    </Badge>
                  </div>
                  {suggestion.count && <span className="text-xs text-gray-500">{suggestion.count} results</span>}
                </button>
              ))}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Recent and Trending Searches */}
      {!filters.query && (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {recentSearches.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center">
                  <History className="h-4 w-4 mr-2" />
                  Recent Searches
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex flex-wrap gap-2">
                  {recentSearches.map((search, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      onClick={() => handleSearch(search)}
                      className="text-xs"
                    >
                      {search}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center">
                <TrendingUp className="h-4 w-4 mr-2" />
                Trending Searches
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex flex-wrap gap-2">
                {trendingSearches.map((search, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    onClick={() => handleSearch(search)}
                    className="text-xs"
                  >
                    {search}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Active Filters Display */}
      {(filters.category !== "all" || filters.brands.length > 0 || filters.inStock || filters.freeShipping) && (
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="text-sm text-gray-600">Active filters:</span>
          {filters.category !== "all" && (
            <Badge variant="secondary" className="flex items-center gap-1">
              {filters.category}
              <X
                className="h-3 w-3 cursor-pointer"
                onClick={() => setFilters((prev) => ({ ...prev, category: "all" }))}
              />
            </Badge>
          )}
          {filters.brands.map((brand) => (
            <Badge key={brand} variant="secondary" className="flex items-center gap-1">
              {brand}
              <X
                className="h-3 w-3 cursor-pointer"
                onClick={() => setFilters((prev) => ({ ...prev, brands: prev.brands.filter((b) => b !== brand) }))}
              />
            </Badge>
          ))}
          {filters.inStock && (
            <Badge variant="secondary" className="flex items-center gap-1">
              In Stock
              <X
                className="h-3 w-3 cursor-pointer"
                onClick={() => setFilters((prev) => ({ ...prev, inStock: false }))}
              />
            </Badge>
          )}
          {filters.freeShipping && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Free Shipping
              <X
                className="h-3 w-3 cursor-pointer"
                onClick={() => setFilters((prev) => ({ ...prev, freeShipping: false }))}
              />
            </Badge>
          )}
        </div>
      )}
    </div>
  )
}
