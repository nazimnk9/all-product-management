"use client"

import Link from "next/link"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { Product } from "@/lib/slices/productsSlice"
import Image from "next/image"

interface ProductCardProps {
  product: Product
  onDelete: () => void
}

export function ProductCard({ product, onDelete }: ProductCardProps) {
  return (
    <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 animate-slide-up">
      <div className="relative h-48 bg-muted overflow-hidden group">
        {product.images && product.images.length > 0 ? (
          <Image
            src={product.images[0] || "/placeholder.svg"}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-110 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground bg-gradient-to-br from-muted to-muted/50">
            <div className="text-center space-y-2">
              <div className="text-3xl">📦</div>
              <p className="text-xs">No image</p>
            </div>
          </div>
        )}
        <div className="absolute top-3 right-3">
          <span className="text-xs bg-primary/90 text-primary-foreground px-2.5 py-1 rounded-full font-semibold shadow-md">
            {product.category.name}
          </span>
        </div>
      </div>

      <CardContent className="pt-4 pb-3">
        <div className="space-y-3">
          <div>
            <h3 className="font-semibold line-clamp-2 text-foreground hover:text-primary transition-colors">
              {product.name}
            </h3>
            <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{product.description}</p>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-border">
            <span className="text-lg font-bold text-primary">${product.price.toFixed(2)}</span>
            <span className="text-xs text-muted-foreground">
              {new Date(product.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
            </span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="gap-2 pt-3 border-t border-border">
        <Link href={`/products/${product.slug}`} className="flex-1">
          <Button
            variant="outline"
            className="w-full h-9 text-sm font-medium transition-all hover:shadow-md bg-transparent"
          >
            View
          </Button>
        </Link>
        <Link href={`/products/${product.slug}/edit`} className="flex-1">
          <Button
            variant="outline"
            className="w-full h-9 text-sm font-medium transition-all hover:shadow-md bg-transparent"
          >
            Edit
          </Button>
        </Link>
        <Button
          variant="destructive"
          size="sm"
          onClick={onDelete}
          className="flex-1 h-9 text-sm font-medium transition-all hover:shadow-md"
        >
          Delete
        </Button>
      </CardFooter>
    </Card>
  )
}
