"use client"

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  getCartV2,
  addToCartV2,
  createCheckoutSession,
  createCashOrder,
} from '@/lib/api'

function mapLocalCart(localItems: any[] = []) {
  return {
    items: localItems.map((item: any, index: number) => ({
      _id: item._id || `local-${index}`,
      product: {
        _id: item._srcId || item.productId || item._id,
        title: item.title || item.name || '',
        image: item.image || item.img || undefined,
        price: item.price || item.unitPrice || 0,
      },
      quantity: item.qty || item.quantity || 1,
    })),
  }
}

function getProductImage(image?: string) {
  if (!image) return null
  return image.startsWith('http')
    ? image
    : `https://ecommerce.routemisr.com/${image}`
}

export default function CheckoutPage() {
  const [cart, setCart] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [processing, setProcessing] = useState(false)

  const [shippingAddress, setShippingAddress] = useState({
    details: '',
    phone: '',
    city: '',
  })

  const router = useRouter()

  const token =
    typeof window !== 'undefined'
      ? localStorage.getItem('token') || undefined
      : undefined

  useEffect(() => {
    let isMounted = true

    const loadCart = async () => {
      setIsLoading(true)

      try {
        const response: any = await getCartV2(token)
        if (!isMounted) return

        const serverCart = response?.data || null

        if (serverCart && (serverCart.items || []).length > 0) {
          setCart(serverCart)
          return
        }

        try {
          const rawCart = localStorage.getItem('cart')
          const localCart = rawCart ? JSON.parse(rawCart) : []

          if (token && localCart.length > 0) {
            // Sync guest cart into server cart after login
            await Promise.all(
              localCart.map((item: any) =>
                addToCartV2(
                  item._srcId || item.productId || item._id,
                  item.quantity || item.qty || 1,
                  token
                )
              )
            )

            const refreshedCart: any = await getCartV2(token)
            if (!isMounted) return

            setCart(refreshedCart?.data || null)
          } else {
            setCart(mapLocalCart(localCart))
          }
        } catch (error) {
          const rawCart = localStorage.getItem('cart')
          const localCart = rawCart ? JSON.parse(rawCart) : []
          setCart(mapLocalCart(localCart))
        }
      } catch (error) {
        if (!isMounted) return

        try {
          const rawCart = localStorage.getItem('cart')
          const localCart = rawCart ? JSON.parse(rawCart) : []
          setCart(mapLocalCart(localCart))
        } catch (err) {
          setCart(null)
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    loadCart()

    return () => {
      isMounted = false
    }
  }, [token])

  async function handleCardCheckout() {
    if (!cart?.id) {
      alert('No cart available — sign in to complete checkout')
      return
    }

    try {
      setProcessing(true)

      const res = await createCheckoutSession(cart.id, token, {
        url: window.location.origin,
        shippingAddress,
      })

      const redirectUrl = res?.url || res?.data?.url || res?.session?.url

      if (redirectUrl) {
        window.location.href = redirectUrl
      } else {
        alert('Checkout session created. No redirect URL returned.')
      }
    } catch (error: any) {
      console.error(error)
      alert(error?.message || 'Checkout failed')
    } finally {
      setProcessing(false)
    }
  }

  async function handleCashCheckout() {
    if (!cart?.id) {
      alert('No cart available — sign in to complete checkout')
      return
    }

    try {
      setProcessing(true)

      await createCashOrder(cart.id, token, shippingAddress)

      alert('Order placed (cash).')
      router.push('/orders')
    } catch (error: any) {
      console.error(error)
      alert(error?.message || 'Cash checkout failed')
    } finally {
      setProcessing(false)
    }
  }

  const total =
    cart?.items?.reduce(
      (sum: number, item: any) =>
        sum + (item.product?.price || 0) * item.quantity,
      0
    ) || 0

  return (
    <main className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-4">Checkout</h1>

      {isLoading ? (
        <p>Loading cart...</p>
      ) : !cart || (cart.items || []).length === 0 ? (
        <p className="text-gray-500">Your cart is empty.</p>
      ) : (
        <div className="space-y-4">

          {/* Cart items summary */}
          <div className="border rounded p-4">
            {cart.items.map((item: any) => {
              const imageUrl = getProductImage(item.product?.image)

              return (
                <div key={item._id} className="flex items-center gap-4 mb-3">

                  {/* Product image */}
                  <div className="w-16 h-16 bg-gray-100 flex items-center justify-center overflow-hidden">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={item.product?.title}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <span className="text-gray-400">No image</span>
                    )}
                  </div>

                  {/* Product details */}
                  <div className="flex-1">
                    <div className="font-medium">{item.product?.title}</div>
                    <div className="text-sm text-gray-600">
                      Qty: {item.quantity}
                    </div>
                  </div>

                  {/* Line total */}
                  <div className="font-semibold">
                    EGP {(item.product?.price || 0) * item.quantity}
                  </div>
                </div>
              )
            })}

            <div className="text-right font-semibold">
              Total: EGP {total}
            </div>
          </div>

          {/* Shipping address form */}
          <div className="border rounded p-4">
            <h2 className="font-semibold mb-2">Shipping Address</h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                value={shippingAddress.details}
                onChange={(e) =>
                  setShippingAddress({
                    ...shippingAddress,
                    details: e.target.value,
                  })
                }
                placeholder="Address details"
                className="border p-2 rounded"
              />

              <input
                value={shippingAddress.phone}
                onChange={(e) =>
                  setShippingAddress({
                    ...shippingAddress,
                    phone: e.target.value,
                  })
                }
                placeholder="Phone"
                className="border p-2 rounded"
              />

              <input
                value={shippingAddress.city}
                onChange={(e) =>
                  setShippingAddress({
                    ...shippingAddress,
                    city: e.target.value,
                  })
                }
                placeholder="City"
                className="border p-2 rounded"
              />
            </div>
          </div>

          {/* Checkout actions */}
          <div className="flex gap-3 justify-end">
            <button
              disabled={processing || !token}
              onClick={handleCardCheckout}
              className="bg-blue-600 text-white px-4 py-2 rounded"
            >
              Pay with Card
            </button>

            <button
              disabled={processing || !token}
              onClick={handleCashCheckout}
              className="bg-gray-100 px-4 py-2 rounded"
            >
              Pay Cash on Delivery
            </button>
          </div>

          {!token && (
            <p className="text-sm text-gray-500 mt-2">
              Sign in to complete payment and create the server-side order.
            </p>
          )}
        </div>
      )}
    </main>
  )
}