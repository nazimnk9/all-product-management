"use client"

import { useRouter } from "next/navigation"
import { useAppDispatch, useAppSelector } from "@/lib/hooks"
import { logout } from "@/lib/slices/authSlice"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export function Navbar() {
  const dispatch = useAppDispatch()
  const router = useRouter()
  const email = useAppSelector((state) => state.auth.email)

  const handleLogout = () => {
    dispatch(logout())
    router.push("/login")
  }

  return (
    <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 md:h-20">
          <Link href="/products" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary/80 rounded-xl flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow">
              <span className="text-white font-bold text-lg">PM</span>
            </div>
            <span className="font-bold text-lg hidden sm:inline text-foreground group-hover:text-primary transition-colors">
              Product Manager
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <span className="text-xs font-bold text-primary">{email?.charAt(0).toUpperCase()}</span>
              </div>
              <span className="text-sm text-muted-foreground truncate max-w-xs">{email}</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="h-9 transition-all hover:shadow-md bg-transparent"
            >
              Logout
            </Button>
          </div>
        </div>
      </div>
    </nav>
  )
}
