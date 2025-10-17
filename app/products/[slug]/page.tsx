"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { useAppDispatch, useAppSelector } from "@/lib/hooks"
import { fetchProductBySlug, deleteProduct } from "@/lib/slices/productsSlice"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import Image from "next/image"
import { DeleteConfirmDialog } from "@/components/delete-confirm-dialog"

export default function ProductDetailsPage() {
  const router = useRouter()
  const params = useParams()
  const slug = params.slug as string
  const dispatch = useAppDispatch()
  const token = useAppSelector((state) => state.auth.token)
  const { currentProduct, loading, error } = useAppSelector((state) => state.products)
  const [deleteConfirm, setDeleteConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (!token) {
      router.push("/login")
      return
    }

    dispatch(fetchProductBySlug({ token, slug }))
  }, [token, slug, router, dispatch])

  const handleDelete = async () => {
    if (!token || !currentProduct) return

    setDeleting(true)
    const result = await dispatch(deleteProduct({ token, id: currentProduct.id }))
    setDeleting(false)

    if (deleteProduct.fulfilled.match(result)) {
      router.push("/products")
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex justify-center items-center py-20">
          <div className="text-center space-y-4">
            <div className="flex justify-center">
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
            <p className="text-muted-foreground">Loading product details...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error || !currentProduct) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center space-y-4">
            <div className="text-5xl">⚠️</div>
            <p className="text-destructive font-medium">{error || "Product not found"}</p>
            <Link href="/products">
              <Button>Back to Products</Button>
            </Link>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 animate-fade-in">
        <Link
          href="/products"
          className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium mb-8 transition-colors"
        >
          ← Back to Products
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
          <div className="relative h-64 sm:h-80 md:h-96 bg-muted rounded-xl overflow-hidden shadow-lg animate-slide-up">
            {currentProduct.images && currentProduct.images.length > 0 ? (
              <Image
                src={currentProduct.images[0] || "/placeholder.svg"}
                alt={currentProduct.name}
                fill
                className="object-cover hover:scale-105 transition-transform duration-300"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                <div className="text-center space-y-2">
                  <div className="text-4xl">🖼️</div>
                  <p>No image available</p>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-6 animate-slide-up">
            <div className="space-y-3">
              <h1 className="text-3xl md:text-4xl font-bold text-foreground">{currentProduct.name}</h1>
              <p className="text-muted-foreground text-base md:text-lg leading-relaxed">{currentProduct.description}</p>
            </div>

            {/* Price and Category Card */}
            <Card className="border-border/50 shadow-md">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">Product Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center pb-4 border-b border-border">
                  <p className="text-sm text-muted-foreground font-medium">Price</p>
                  <p className="text-2xl md:text-3xl font-bold text-primary">${currentProduct.price.toFixed(2)}</p>
                </div>

                <div className="flex justify-between items-center pb-4 border-b border-border">
                  <p className="text-sm text-muted-foreground font-medium">Category</p>
                  <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium">
                    {currentProduct.category.name}
                  </span>
                </div>

                <div className="flex justify-between items-center pb-4 border-b border-border">
                  <p className="text-sm text-muted-foreground font-medium">Product ID</p>
                  <p className="font-mono text-xs md:text-sm text-muted-foreground">
                    {currentProduct.id.slice(0, 8)}...
                  </p>
                </div>

                <div className="flex justify-between items-center">
                  <p className="text-sm text-muted-foreground font-medium">Created</p>
                  <p className="text-sm text-foreground">
                    {new Date(currentProduct.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                </div>
              </CardContent>
            </Card>

            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <Link href={`/products/${currentProduct.slug}/edit`} className="flex-1">
                <Button className="w-full h-11 font-semibold transition-all hover:shadow-lg">✏️ Edit Product</Button>
              </Link>
              <Button
                variant="destructive"
                onClick={() => setDeleteConfirm(true)}
                className="flex-1 h-11 font-semibold transition-all hover:shadow-lg"
              >
                🗑️ Delete
              </Button>
            </div>
          </div>
        </div>
      </main>

      <DeleteConfirmDialog
        open={deleteConfirm}
        onConfirm={handleDelete}
        onCancel={() => setDeleteConfirm(false)}
        title="Delete Product"
        description="Are you sure you want to delete this product? This action cannot be undone."
        isLoading={deleting}
      />
    </div>
  )
}
