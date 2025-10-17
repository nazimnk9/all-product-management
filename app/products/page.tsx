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
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 animate-fade-in">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 md:mb-12">
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground">Products</h1>
            <p className="text-muted-foreground text-sm md:text-base">Manage your product catalog</p>
          </div>
          <Link href="/products/create" className="w-full sm:w-auto">
            <Button className="w-full sm:w-auto h-11 font-semibold transition-all hover:shadow-lg">
              + Create Product
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Input
            placeholder="Search products by name..."
            value={searchInput}
            onChange={(e) => handleSearch(e.target.value)}
            className="md:col-span-2 h-11 transition-all"
          />
          <Select value={selectedCategory || "all"} onValueChange={handleCategoryChange}>
            <SelectTrigger className="h-11">
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Error State */}
        {error && (
          <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-lg mb-6 animate-slide-down">
            <p className="text-sm text-destructive font-medium">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {loading && !items.length ? (
          <div className="flex justify-center items-center py-20">
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
              <p className="text-muted-foreground">Loading products...</p>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-20">
            <div className="space-y-4">
              <div className="text-5xl">📦</div>
              <p className="text-muted-foreground text-lg">No products found</p>
              <p className="text-sm text-muted-foreground">Try adjusting your search or filters</p>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6 mb-8 animate-slide-up">
              {items.map((product) => (
                <ProductCard key={product.id} product={product} onDelete={() => setDeleteId(product.id)} />
              ))}
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-8 border-t border-border">
              <Button
                variant="outline"
                onClick={handlePreviousPage}
                disabled={currentPage === 0}
                className="w-full sm:w-auto h-10 bg-transparent"
              >
                ← Previous
              </Button>
              <span className="text-sm text-muted-foreground font-medium">
                Page <span className="font-bold text-foreground">{currentPage + 1}</span>
              </span>
              <Button
                variant="outline"
                onClick={handleNextPage}
                disabled={items.length < pageSize}
                className="w-full sm:w-auto h-10 bg-transparent"
              >
                Next →
              </Button>
            </div>
          </>
        )}
      </main>

      <DeleteConfirmDialog
        open={deleteId !== null}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        title="Delete Product"
        description="Are you sure you want to delete this product? This action cannot be undone."
      />
    </div>
  )
}
