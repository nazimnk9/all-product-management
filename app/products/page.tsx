"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAppDispatch, useAppSelector } from "@/lib/hooks"
import {
  fetchProducts,
  searchProducts,
  fetchCategories,
  deleteProduct,
  setCurrentPage,
  setSearchQuery,
  setSelectedCategory,
} from "@/lib/slices/productsSlice"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ProductCard } from "@/components/product-card"
import { DeleteConfirmDialog } from "@/components/delete-confirm-dialog"
import Link from "next/link"

export default function ProductsPage() {
  const router = useRouter()
  const dispatch = useAppDispatch()
  const token = useAppSelector((state) => state.auth.token)
  const { items, categories, loading, error, currentPage, pageSize, searchQuery, selectedCategory } = useAppSelector(
    (state) => state.products,
  )
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [searchInput, setSearchInput] = useState("")

  useEffect(() => {
    if (!token) {
      router.push("/login")
      return
    }

    dispatch(fetchCategories({ token }))
  }, [token, router, dispatch])

  useEffect(() => {
    if (!token) return

    if (searchQuery) {
      dispatch(searchProducts({ token, searchText: searchQuery }))
    } else {
      dispatch(
        fetchProducts({
          token,
          offset: currentPage * pageSize,
          limit: pageSize,
          categoryId: selectedCategory || undefined,
        }),
      )
    }
  }, [token, currentPage, pageSize, searchQuery, selectedCategory, dispatch])

  const handleSearch = (value: string) => {
    setSearchInput(value)
    dispatch(setSearchQuery(value))
  }

  const handleCategoryChange = (value: string) => {
    dispatch(setSelectedCategory(value === "all" ? null : value))
  }

  const handleDelete = async () => {
    if (!token || !deleteId) return

    await dispatch(deleteProduct({ token, id: deleteId }))
    setDeleteId(null)
  }

  const handlePreviousPage = () => {
    if (currentPage > 0) {
      dispatch(setCurrentPage(currentPage - 1))
    }
  }

  const handleNextPage = () => {
    dispatch(setCurrentPage(currentPage + 1))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 animate-fade-in">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 md:mb-12">
          <div className="space-y-2">
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
              Products
            </h1>
            <p className="text-muted-foreground text-sm md:text-base">Manage your product catalog with ease</p>
          </div>
          <Link href="/products/create" className="w-full sm:w-auto">
            <Button className="w-full sm:w-auto h-12 font-semibold text-base transition-all hover:shadow-xl glow-primary gradient-primary text-white border-0">
              + Create Product
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 p-6 rounded-2xl bg-gradient-to-r from-primary/5 via-secondary/5 to-accent/5 border border-border/50 backdrop-blur-sm">
          <div className="md:col-span-2">
            <label className="text-sm font-semibold text-foreground mb-2 block">Search Products</label>
            <Input
              type="text"
              placeholder="Search by product name..."
              value={searchInput}
              onChange={(e) => handleSearch(e.target.value)}
              className="h-11 border-2 border-border focus:ring-2 focus:ring-primary transition-all"
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-foreground mb-2 block">Filter by Category</label>
            <Select value={selectedCategory || "all"} onValueChange={handleCategoryChange}>
              <SelectTrigger className="h-11 border-2 border-border focus:ring-2 focus:ring-primary">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="p-6 mb-8 bg-gradient-to-r from-destructive/10 to-destructive/5 border-2 border-destructive/30 rounded-xl animate-slide-down">
            <p className="text-destructive font-semibold">⚠ Error: {error}</p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-80 bg-gradient-to-br from-muted to-muted/50 rounded-xl animate-pulse" />
            ))}
          </div>
        )}

        {/* Products Grid */}
        {!loading && items.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8 animate-fade-in">
            {items.map((product) => (
              <ProductCard key={product.id} product={product} onDelete={() => setDeleteId(product.id)} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && items.length === 0 && (
          <div className="text-center py-16 animate-slide-up">
            <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
              <span className="text-4xl">📦</span>
            </div>
            <h3 className="text-2xl font-bold text-foreground mb-2">No Products Found</h3>
            <p className="text-muted-foreground mb-6">Start by creating your first product</p>
            <Link href="/products/create">
              <Button className="gradient-primary text-white border-0 h-11 font-semibold glow-primary">
                Create First Product
              </Button>
            </Link>
          </div>
        )}

        {/* Pagination */}
        {!loading && items.length > 0 && (
          <div className="flex justify-between items-center pt-8 border-t-2 border-border">
            <Button
              variant="outline"
              onClick={handlePreviousPage}
              disabled={currentPage === 0}
              className="h-11 border-2 border-border hover:border-primary hover:text-primary transition-all bg-transparent"
            >
              ← Previous
            </Button>
            <span className="text-sm font-semibold text-muted-foreground">Page {currentPage + 1}</span>
            <Button
              variant="outline"
              onClick={handleNextPage}
              disabled={items.length < pageSize}
              className="h-11 border-2 border-border hover:border-primary hover:text-primary transition-all bg-transparent"
            >
              Next →
            </Button>
          </div>
        )}
      </main>

      <DeleteConfirmDialog
        isOpen={!!deleteId}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        title="Delete Product"
        description="Are you sure you want to delete this product? This action cannot be undone."
      />
    </div>
  )
}
