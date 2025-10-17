"use client"

import { useRouter } from "next/navigation"
import { useAppDispatch, useAppSelector } from "@/lib/hooks"
import { createProduct, fetchCategories } from "@/lib/slices/productsSlice"
import { Navbar } from "@/components/navbar"
import { ProductForm } from "@/components/product-form"
import { useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function CreateProductPage() {
  const router = useRouter()
  const dispatch = useAppDispatch()
  const token = useAppSelector((state) => state.auth.token)
  const categories = useAppSelector((state) => state.products.categories)

  useEffect(() => {
    if (!token) {
      router.push("/login")
      return
    }

    if (categories.length === 0) {
      dispatch(fetchCategories({ token }))
    }
  }, [token, router, dispatch, categories.length])

  const handleSubmit = async (formData: any) => {
    if (!token) return

    const result = await dispatch(
      createProduct({
        token,
        product: {
          name: formData.name,
          description: formData.description,
          price: Number.parseFloat(formData.price),
          images: formData.images,
          categoryId: formData.categoryId,
          category: categories.find((c) => c.id === formData.categoryId)!,
        },
      }),
    )

    if (createProduct.fulfilled.match(result)) {
      router.push("/products")
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 animate-fade-in">
        <div className="mb-8 space-y-4">
          <Link href="/products">
            <Button variant="ghost" className="gap-2 pl-0 hover:pl-0">
              ← Back to Products
            </Button>
          </Link>
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground">Create Product</h1>
            <p className="text-muted-foreground">Add a new product to your catalog</p>
          </div>
        </div>

        <ProductForm onSubmit={handleSubmit} categories={categories} />
      </main>
    </div>
  )
}
