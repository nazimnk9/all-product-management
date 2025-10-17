"use client"

import { useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { useAppDispatch, useAppSelector } from "@/lib/hooks"
import { fetchProductBySlug, updateProduct, fetchCategories } from "@/lib/slices/productsSlice"
import { ProductForm } from "@/components/product-form"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function EditProductPage() {
  const router = useRouter()
  const params = useParams()
  const slug = params.slug as string
  const dispatch = useAppDispatch()
  const token = useAppSelector((state) => state.auth.token)
  const { currentProduct, loading, error, categories } = useAppSelector((state) => state.products)

  useEffect(() => {
    if (!token) {
      router.push("/login")
      return
    }

    dispatch(fetchProductBySlug({ token, slug }))
    if (categories.length === 0) {
      dispatch(fetchCategories({ token }))
    }
  }, [token, slug, router, dispatch, categories.length])

  const handleSubmit = async (formData: any) => {
    if (!token || !currentProduct) return

    const result = await dispatch(
      updateProduct({
        token,
        id: currentProduct.id,
        product: {
          name: formData.name,
          description: formData.description,
          price: Number.parseFloat(formData.price),
          images: formData.images,
          categoryId: formData.categoryId,
        },
      }),
    )

    if (updateProduct.fulfilled.match(result)) {
      router.push(`/products/${currentProduct.slug}`)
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
            <p className="text-muted-foreground">Loading product...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error || !currentProduct) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 animate-fade-in">
        <div className="mb-8 space-y-4">
          <Link href={`/products/${currentProduct.slug}`}>
            <Button variant="ghost" className="gap-2 pl-0 hover:pl-0">
              ← Back to Product
            </Button>
          </Link>
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground">Edit Product</h1>
            <p className="text-muted-foreground">Update product information</p>
          </div>
        </div>

        <ProductForm mode="edit" product={currentProduct} categories={categories} onSubmit={handleSubmit} />
      </main>
    </div>
  )
}
