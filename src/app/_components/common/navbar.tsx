"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { NavigationMenu, NavigationMenuItem } from "@/components/ui/navigation-menu"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"

import { User, ShoppingCart, LogOut } from "lucide-react"
import { getCartV2 } from "@/lib/api"

export default function Navbar() {

  const pathname = usePathname()
  const router = useRouter()

  const [mounted, setMounted] = useState(false)
  const [cartCount, setCartCount] = useState(0)

  // prevent hydration mismatch
  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {

    if (!mounted) return

    async function loadCart() {
      try {

        const rawLocal = localStorage.getItem("cart")

        if (rawLocal) {
          try {
            const parsed = JSON.parse(rawLocal)

            const localCount = Array.isArray(parsed)
              ? parsed.reduce(
                  (s: number, it: any) => s + (it.quantity || it.qty || 1),
                  0
                )
              : 0

            if (localCount > 0) {
              setCartCount(localCount)
              return
            }

          } catch {}
        }

        const token = localStorage.getItem("token") || undefined

        if (token) {

          const res: any = await getCartV2(token)

          const items = res?.data?.items || res?.items || []

          const count = Array.isArray(items)
            ? items.reduce(
                (s: number, it: any) => s + (it.quantity || it.qty || 1),
                0
              )
            : 0

          setCartCount(count)

        } else {
          setCartCount(0)
        }

      } catch {
        setCartCount(0)
      }
    }

    loadCart()

    function onStorage(e: StorageEvent) {
      if (e.key === "cart" || e.key === "token") loadCart()
    }

    function onCartUpdated() {
      loadCart()
    }

    window.addEventListener("storage", onStorage)
    window.addEventListener("cart-updated", onCartUpdated as EventListener)

    return () => {
      window.removeEventListener("storage", onStorage)
      window.removeEventListener("cart-updated", onCartUpdated as EventListener)
    }

  }, [mounted])

  const isActive = (href: string) => pathname === href

  if (!mounted) return null

  return (
    <nav className="bg-[#f5f5f5e5] shadow-md">

      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">

        {/* Logo */}
        <div className="text-2xl font-bold text-black flex items-center gap-3">
          <Avatar className="rounded-lg">
            <AvatarFallback className="rounded-lg bg-black text-white">
              S
            </AvatarFallback>
          </Avatar>
          <Link href="/">ShopMart</Link>
        </div>

        {/* Navigation */}
        <div className="flex gap-8">

          <NavigationMenu className="gap-6">

            <NavigationMenuItem>
              <Link
                href="/products"
                className={`px-4 py-2 rounded transition ${
                  isActive("/products")
                    ? "bg-black text-white font-semibold"
                    : "text-gray-700"
                }`}
              >
                Products
              </Link>
            </NavigationMenuItem>

            <NavigationMenuItem>
              <Link
                href="/brands"
                className={`px-4 py-2 rounded transition ${
                  isActive("/brands")
                    ? "bg-black text-white font-semibold"
                    : "text-gray-700"
                }`}
              >
                Brands
              </Link>
            </NavigationMenuItem>

            <NavigationMenuItem>
              <Link
                href="/categories"
                className={`px-4 py-2 rounded transition ${
                  isActive("/categories")
                    ? "bg-black text-white font-semibold"
                    : "text-gray-700"
                }`}
              >
                Categories
              </Link>
            </NavigationMenuItem>

          </NavigationMenu>

        </div>

        {/* Right actions */}
        <div className="flex items-center gap-4">

          {/* User menu */}
          <DropdownMenu>

            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="p-2 text-xl">
                <User size={22} />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end">

              <DropdownMenuGroup>

                <DropdownMenuItem asChild>
                  <Link href="/profile">Profile</Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild>
                  <Link href="/orders">Orders</Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild>
                  <Link href="/wishList">Wishlist</Link>
                </DropdownMenuItem>

              </DropdownMenuGroup>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                onSelect={() => {
                  localStorage.removeItem("token")
                  router.push("/auth/sign-in")
                }}
              >
                <div className="flex items-center gap-2">
                  <LogOut size={16} /> Sign out
                </div>
              </DropdownMenuItem>

            </DropdownMenuContent>

          </DropdownMenu>

          {/* Cart */}
          <Link
            href="/cart"
            className="relative inline-flex p-2 text-gray-700 hover:text-black"
          >
            <ShoppingCart size={22} />

            <span className="absolute -top-1 -right-1 w-5 h-5 bg-black text-white text-xs rounded-full flex items-center justify-center font-semibold">
              {mounted ? cartCount : 0}
            </span>

          </Link>

        </div>

      </div>

    </nav>
  )
}