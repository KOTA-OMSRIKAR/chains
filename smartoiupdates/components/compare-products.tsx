"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { Star, ExternalLink, RefreshCw, Search, Plus, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { mockProducts } from "@/lib/mock-data"

interface PriceComparison {
  platform: string
  price: number
  originalPrice?: number
  availability: string
  rating: number
  reviews: number
  shipping: string
  url: string
  logo: string
}

interface CompareProduct {
  id: string
  name: string
  image: string
  category: string
  prices: PriceComparison[]
  description: string
  stock_count: number
}

// Convert mockProducts to CompareProduct format with price comparisons
const convertToCompareProduct = (product: any): CompareProduct => {
  const basePrice = product.price
  const originalPrice = product.original_price
  
  return {
    id: product.id,
    name: product.name,
    image: product.image,
    category: product.type,
    prices: [
      {
        platform: "Trendify",
        price: basePrice,
        originalPrice: originalPrice,
        availability: product.stock_count > 0 ? "In Stock" : "Out of Stock",
        rating: 4.5,
        reviews: Math.floor(Math.random() * 1000) + 100,
        shipping: "Free Delivery",
        url: `/product/${product.id}`,
        logo: "🛍️",
      },
      {
        platform: "Amazon",
        price: Math.round((basePrice * (1 + (Math.random() * 0.3 - 0.1))) * 100) / 100,
        originalPrice: originalPrice ? Math.round((originalPrice * (1 + (Math.random() * 0.2 - 0.1))) * 100) / 100 : undefined,
        availability: "In Stock",
        rating: 4.3 + Math.random() * 0.4,
        reviews: Math.floor(Math.random() * 2000) + 500,
        shipping: "Free Delivery",
        url: "#",
        logo: "🛒",
      },
      {
        platform: "eBay",
        price: Math.round((basePrice * (1 + (Math.random() * 0.4 - 0.2))) * 100) / 100,
        availability: Math.random() > 0.3 ? "In Stock" : "Limited Stock",
        rating: 4.1 + Math.random() * 0.4,
        reviews: Math.floor(Math.random() * 1500) + 200,
        shipping: Math.random() > 0.5 ? "Free Shipping" : "$9.99 Shipping",
        url: "#",
        logo: "🏪",
      },
    ],
    description: product.description,
    stock_count: product.stock_count,
  }
}

// Generate compare data from mock products
const generateCompareData = (): CompareProduct[] => {
  return mockProducts.slice(0, 6).map(convertToCompareProduct)
}

const mockCompareData: CompareProduct[] = generateCompareData()

export function CompareProducts() {
  const [products] = useState<CompareProduct[]>(mockCompareData)
  const [refreshing, setRefreshing] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState([])
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [comparedProducts, setComparedProducts] = useState<string[]>([])
  const [showSearchBar, setShowSearchBar] = useState(false)
  const [searchHistory, setSearchHistory] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [filteredSuggestions, setFilteredSuggestions] = useState<string[]>([])

  // Popular search terms for suggestions
  const popularSearches = [
    "iPhone", "Headphones", "Laptop", "Camera", "Watch", "Shoes", "Bag", "Book", "Chair", "Table"
  ]

  // Load search history from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('compareSearchHistory')
    if (savedHistory) {
      setSearchHistory(JSON.parse(savedHistory))
    }
  }, [])

  // Save search history to localStorage
  const saveSearchHistory = (query: string) => {
    if (query.trim()) {
      const newHistory = [query, ...searchHistory.filter(h => h !== query)].slice(0, 10)
      setSearchHistory(newHistory)
      localStorage.setItem('compareSearchHistory', JSON.stringify(newHistory))
    }
  }

  // Handle search input changes with suggestions
  const handleSearchInputChange = (value: string) => {
    setSearchQuery(value)
    
    if (value.trim()) {
      // Filter suggestions based on input
      const suggestions = [...popularSearches, ...searchHistory]
        .filter(item => 
          item.toLowerCase().includes(value.toLowerCase()) && 
          item.toLowerCase() !== value.toLowerCase()
        )
        .slice(0, 8)
      
      setFilteredSuggestions(suggestions)
      setShowSuggestions(true)
    } else {
      setShowSuggestions(false)
      setFilteredSuggestions([])
    }
  }

  // Select a suggestion
  const selectSuggestion = (suggestion: string) => {
    setSearchQuery(suggestion)
    setShowSuggestions(false)
    setFilteredSuggestions([])
  }

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element
      if (!target.closest('.search-container')) {
        setShowSuggestions(false)
      }
    }
    
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [])

  useEffect(() => {
    if (searchQuery.trim()) {
      setIsLoading(true)
      // Simulate API delay
      const timer = setTimeout(() => {
        const filtered = mockProducts
          .filter(
            (product) =>
              product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
              product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
              product.type.toLowerCase().includes(searchQuery.toLowerCase())
          )
          .slice(0, 10)
        setSearchResults(filtered)
        setIsLoading(false)
      }, 300)
      
      return () => clearTimeout(timer)
    } else {
      setSearchResults([])
      setIsLoading(false)
    }
  }, [searchQuery])

  // Get products to display (either compared products or all available products)
  const getDisplayProducts = () => {
    if (comparedProducts.length > 0) {
      // Show only compared products
      return mockCompareData.filter(product => comparedProducts.includes(product.id))
    } else {
      // Show all available products when nothing is being compared
      return mockCompareData
    }
  }

  const displayProducts = getDisplayProducts()

  const handleRefreshPrices = async () => {
    setRefreshing(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000))
    setRefreshing(false)
  }

  const addToComparison = (productId: string) => {
    if (!comparedProducts.includes(productId) && comparedProducts.length < 4) {
      setComparedProducts([...comparedProducts, productId])
    }
  }

  const removeFromComparison = (productId: string) => {
    setComparedProducts(comparedProducts.filter((id) => id !== productId))
  }

  const getBestPrice = (prices: PriceComparison[]) => {
    return Math.min(...prices.map((p) => p.price))
  }

  const getBestPricePlatform = (prices: PriceComparison[]) => {
    return prices.find((p) => p.price === getBestPrice(prices))
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      saveSearchHistory(searchQuery)
      setIsSearchOpen(true)
    }
  }

  const handleQuickSearch = (query: string) => {
    setSearchQuery(query)
    saveSearchHistory(query)
    setIsSearchOpen(true)
  }

  const clearSearchHistory = () => {
    setSearchHistory([])
    localStorage.removeItem('compareSearchHistory')
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Enhanced Search Bar */}
      <div className="mb-8">
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Price Comparison</h1>
            <p className="text-gray-600">Compare prices across multiple platforms to get the best deals</p>
          </div>
          
          {/* Main Search Bar */}
          <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto search-container">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                placeholder="Search for products to compare (e.g., iPhone, headphones, laptop)..."
                value={searchQuery}
                onChange={(e) => handleSearchInputChange(e.target.value)}
                onFocus={() => searchQuery.trim() && setShowSuggestions(true)}
                className="pl-12 pr-4 py-3 text-lg border-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              />
              <Button 
                type="submit" 
                className="absolute right-2 top-1/2 transform -translate-y-1/2"
                disabled={!searchQuery.trim()}
              >
                Search
              </Button>
              
              {/* Search Suggestions Dropdown */}
              {showSuggestions && filteredSuggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto">
                  {filteredSuggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => selectSuggestion(suggestion)}
                      className="w-full text-left px-4 py-2 hover:bg-gray-50 focus:bg-gray-50 focus:outline-none border-b border-gray-100 last:border-b-0"
                    >
                      <div className="flex items-center space-x-2">
                        <Search className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-700">{suggestion}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            {/* Quick Search Suggestions */}
            <div className="mt-4">
              <div className="flex flex-wrap justify-center gap-2 mb-3">
                {popularSearches.slice(0, 5).map((suggestion) => (
                  <Button
                    key={suggestion}
                    variant="outline"
                    size="sm"
                    onClick={() => handleQuickSearch(suggestion)}
                    className="text-sm"
                  >
                    {suggestion}
                  </Button>
                ))}
              </div>
              
              {/* Search History */}
              {searchHistory.length > 0 && (
                <div className="text-center">
                  <div className="flex items-center justify-center space-x-2 text-sm text-gray-600">
                    <span>Recent searches:</span>
                    <div className="flex flex-wrap justify-center gap-1">
                      {searchHistory.slice(0, 5).map((historyItem, index) => (
                        <Button
                          key={index}
                          variant="ghost"
                          size="sm"
                          onClick={() => handleQuickSearch(historyItem)}
                          className="text-xs h-6 px-2 text-blue-600 hover:text-blue-800"
                        >
                          {historyItem}
                        </Button>
                      ))}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={clearSearchHistory}
                      className="text-xs h-6 px-2 text-red-600 hover:text-red-800"
                    >
                      Clear
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </form>
        </div>
      </div>

      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <Button 
            variant="outline" 
            onClick={() => setShowSearchBar(!showSearchBar)}
            className="flex items-center space-x-2"
          >
            <Search className="h-4 w-4" />
            <span>Advanced Search</span>
          </Button>
          
          {comparedProducts.length > 0 && (
            <Badge variant="secondary" className="px-3 py-1">
              {comparedProducts.length} products selected
            </Badge>
          )}
        </div>
        
        <div className="flex items-center space-x-4">
          <Dialog open={isSearchOpen} onOpenChange={setIsSearchOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="flex items-center space-x-2 bg-transparent">
                <Plus className="h-4 w-4" />
                <span>Add Product</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Search Products to Compare</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search for products to compare..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                
                {/* Search Filters */}
                <div className="flex space-x-2">
                  <select className="px-3 py-2 border rounded-md text-sm">
                    <option value="">All Categories</option>
                    <option value="electronics">Electronics</option>
                    <option value="furniture">Furniture</option>
                    <option value="clothing">Clothing</option>
                    <option value="books">Books</option>
                  </select>
                  <select className="px-3 py-2 border rounded-md text-sm">
                    <option value="">All Prices</option>
                    <option value="0-50">Under $50</option>
                    <option value="50-100">$50 - $100</option>
                    <option value="100-500">$100 - $500</option>
                    <option value="500+">Over $500</option>
                  </select>
                </div>
                
                <div className="max-h-96 overflow-y-auto space-y-2">
                  {isLoading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                      <p className="text-gray-500">Searching products...</p>
                    </div>
                  ) : searchResults.length > 0 ? (
                    searchResults.map((product) => (
                      <div
                        key={product.id}
                        className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center space-x-3">
                          <Image
                            src={product.image || "/placeholder.svg"}
                            alt={product.name}
                            width={40}
                            height={40}
                            className="rounded object-cover"
                          />
                          <div>
                            <h4 className="font-medium">{product.name}</h4>
                            <p className="text-sm text-gray-600">${product.price}</p>
                            <p className="text-xs text-gray-500 capitalize">{product.type}</p>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => {
                            addToComparison(product.id)
                            setIsSearchOpen(false)
                            setSearchQuery("")
                          }}
                          disabled={comparedProducts.includes(product.id) || comparedProducts.length >= 4}
                        >
                          {comparedProducts.includes(product.id) ? "Added" : "Add"}
                        </Button>
                      </div>
                    ))
                  ) : searchQuery ? (
                    <div className="text-center py-8">
                      <Search className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                      <p className="text-gray-500 mb-2">No products found</p>
                      <p className="text-sm text-gray-400">Try different keywords or check your spelling</p>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-gray-500">Start typing to search for products</p>
                    </div>
                  )}
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <Button onClick={handleRefreshPrices} disabled={refreshing} className="flex items-center space-x-2">
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
            <span>Refresh Prices</span>
          </Button>
        </div>
      </div>

      {comparedProducts.length > 0 && (
        <Card className="mb-8 bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-lg">Products Being Compared ({comparedProducts.length}/4)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {comparedProducts.map((productId) => {
                const product = mockProducts.find((p) => p.id === productId)
                return product ? (
                  <div key={productId} className="flex items-center space-x-2 bg-white px-3 py-2 rounded-lg border">
                    <Image
                      src={product.image || "/placeholder.svg"}
                      alt={product.name}
                      width={24}
                      height={24}
                      className="rounded object-cover"
                    />
                    <span className="text-sm font-medium">{product.name}</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removeFromComparison(productId)}
                      className="h-6 w-6 p-0"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ) : null
              })}
            </div>
            {comparedProducts.length >= 2 && (
              <Button
                className="mt-4"
                onClick={() => {
                  document.getElementById("comparison-results")?.scrollIntoView({ behavior: "smooth" })
                }}
              >
                View Detailed Comparison
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {comparedProducts.length === 0 && (
        <Card className="mb-8 bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-xl text-center">🛍️ Our Products</CardTitle>
            <p className="text-center text-gray-600">Browse and compare our amazing products across different platforms</p>
          </CardHeader>
        </Card>
      )}

      <div className="space-y-8" id="comparison-results">
        {displayProducts.map((product) => {
          const bestPrice = getBestPrice(product.prices)
          const bestPlatform = getBestPricePlatform(product.prices)

          return (
            <Card key={product.id} className="overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <Image
                      src={product.image || "/placeholder.svg"}
                      alt={product.name}
                      width={120}
                      height={120}
                      className="rounded-lg object-cover"
                    />
                    <div className="flex-1">
                      <CardTitle className="text-xl mb-2">{product.name}</CardTitle>
                      <Badge variant="secondary" className="mb-4">
                        {product.category}
                      </Badge>
                      <div className="flex items-center space-x-4">
                        <div className="text-2xl font-bold text-green-600">Best Price: ${bestPrice}</div>
                        <div className="text-sm text-gray-600">
                          Available on {bestPlatform?.platform} {bestPlatform?.logo}
                        </div>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => addToComparison(product.id)}
                    disabled={comparedProducts.includes(product.id) || comparedProducts.length >= 4}
                  >
                    {comparedProducts.includes(product.id) ? "Added to Compare" : "Compare"}
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="p-6">
                <div className="grid md:grid-cols-3 gap-6">
                  {product.prices.map((price, index) => (
                    <div
                      key={index}
                      className={`border rounded-lg p-4 ${
                        price.price === bestPrice ? "border-green-500 bg-green-50" : "border-gray-200"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <span className="text-lg">{price.logo}</span>
                          <span className="font-semibold">{price.platform}</span>
                        </div>
                        {price.price === bestPrice && <Badge className="bg-green-500">Best Price</Badge>}
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <span className="text-2xl font-bold">${price.price}</span>
                          {price.originalPrice && (
                            <span className="text-sm text-gray-500 line-through">${price.originalPrice}</span>
                          )}
                        </div>

                        <div className="flex items-center space-x-1">
                          <div className="flex">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`h-4 w-4 ${
                                  i < Math.floor(price.rating) ? "text-yellow-400 fill-current" : "text-gray-300"
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-sm text-gray-600">
                            {price.rating} ({price.reviews.toLocaleString()})
                          </span>
                        </div>

                        <div className="text-sm space-y-1">
                          <div
                            className={`${
                              price.availability === "In Stock"
                                ? "text-green-600"
                                : price.availability === "Limited Stock"
                                  ? "text-orange-600"
                                  : "text-red-600"
                            }`}
                          >
                            {price.availability}
                          </div>
                          <div className="text-gray-600">{price.shipping}</div>
                        </div>

                        <Button className="w-full mt-3" asChild>
                          <a href={price.url} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="h-4 w-4 mr-2" />
                            View on {price.platform}
                          </a>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {comparedProducts.length >= 2 && (
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Detailed Product Comparison</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-4 font-medium">Feature</th>
                    {comparedProducts.map((productId) => {
                      const product = mockProducts.find((p) => p.id === productId)
                      return product ? (
                        <th key={productId} className="text-center p-4 font-medium min-w-[200px]">
                          <div className="flex flex-col items-center space-y-2">
                            <Image
                              src={product.image || "/placeholder.svg"}
                              alt={product.name}
                              width={60}
                              height={60}
                              className="rounded object-cover"
                            />
                            <span className="text-sm">{product.name}</span>
                          </div>
                        </th>
                      ) : null
                    })}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="p-4 font-medium">Price</td>
                    {comparedProducts.map((productId) => {
                      const product = mockProducts.find((p) => p.id === productId)
                      return product ? (
                        <td key={productId} className="text-center p-4">
                          <span className="text-lg font-bold text-green-600">${product.price}</span>
                        </td>
                      ) : null
                    })}
                  </tr>
                  <tr className="border-b">
                    <td className="p-4 font-medium">Stock</td>
                    {comparedProducts.map((productId) => {
                      const product = mockProducts.find((p) => p.id === productId)
                      return product ? (
                        <td key={productId} className="text-center p-4">
                          <Badge
                            className={
                              product.stock_count > 0 ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                            }
                          >
                            {product.stock_count > 0 ? `${product.stock_count} in stock` : "Out of stock"}
                          </Badge>
                        </td>
                      ) : null
                    })}
                  </tr>
                  <tr className="border-b">
                    <td className="p-4 font-medium">Description</td>
                    {comparedProducts.map((productId) => {
                      const product = mockProducts.find((p) => p.id === productId)
                      return product ? (
                        <td key={productId} className="text-center p-4 text-sm">
                          {product.description}
                        </td>
                      ) : null
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="mt-8 text-center text-sm text-gray-500">
        <p>Prices are updated regularly. Last updated: {new Date().toLocaleString()}</p>
        <p>Actual prices may vary. Please verify on the respective platforms.</p>
      </div>
    </div>
  )
}
