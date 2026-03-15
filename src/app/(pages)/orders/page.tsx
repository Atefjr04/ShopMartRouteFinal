"use client"

import React, { useEffect, useState } from 'react'
import { getUserOrders } from '@/lib/api'

function fmtDate(dateValue: string | number | undefined) {
  if (!dateValue) return '—'

  try {
    const date = new Date(dateValue)
    return date.toLocaleString()
  } catch (error) {
    return String(dateValue)
  }
}

function formatEGP(value: number) {
  return `EGP ${Number(value || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function getItemsFromOrder(order: any) {
  return (
    order.items ||
    order.orderItems ||
    order.products ||
    order.cart?.items ||
    order.cart?.products ||
    []
  )
}

function getTotalFromOrder(order: any) {
  const directTotal =
    order.total ||
    order.amount ||
    order.grandTotal ||
    order.totalPrice ||
    order.finalPrice

  if (typeof directTotal === 'number' && directTotal > 0) {
    return directTotal
  }

  const items = getItemsFromOrder(order)

  if (Array.isArray(items) && items.length > 0) {
    return items.reduce((sum: number, item: any) => {
      const price =
        Number(
          item.price ??
            item.unitPrice ??
            item.priceAfterDiscount ??
            item.amount ??
            0
        ) || 0

      const quantity =
        Number(item.quantity ?? item.qty ?? item.count ?? 1) || 1

      return sum + price * quantity
    }, 0)
  }

  return 0
}

function Badge({
  children,
  color = 'gray',
}: {
  children: React.ReactNode
  color?: 'green' | 'red' | 'gray'
}) {
  const badgeColor =
    color === 'green'
      ? 'bg-green-100 text-green-800'
      : color === 'red'
      ? 'bg-red-100 text-red-800'
      : 'bg-gray-100 text-gray-800'

  return (
    <span className={`inline-block px-2 py-1 text-xs rounded ${badgeColor}`}>
      {children}
    </span>
  )
}

function OrderCard({ order }: any) {
  const [open, setOpen] = useState(false)

  const {
    orderNum,
    created,
    updated,
    total,
    paymentMethod,
    paid,
    delivered,
    shipping,
    phone,
    items,
  } = order

  return (
    <div className="bg-white border rounded p-4 relative shadow-sm overflow-hidden">

      {/* Top section: basic order summary */}
      <div className="flex justify-between items-start">

        {/* Left side: order info + status */}
        <div>
          <div className="text-lg font-medium">Order #{orderNum}</div>

          <div className="text-sm text-gray-600 mt-1">
            Order Date: {fmtDate(created)}
          </div>

          <div className="mt-2 flex items-center gap-3">
            <div>Payment:</div>

            <div className="flex items-center gap-2">
              <Badge color={paid ? 'green' : 'gray'}>
                {paymentMethod}
                {paid ? ' · Paid' : ''}
              </Badge>
            </div>

            <div className="ml-2">Delivered:</div>

            <Badge color={delivered ? 'green' : 'red'}>
              {delivered ? 'Yes' : 'No'}
            </Badge>
          </div>
        </div>

        {/* Right side: order total + shipping city */}
        <div className="text-right">
          <div className="font-semibold">{formatEGP(total)}</div>

          <div className="text-sm text-gray-500 mt-2">
            Shipping: {shipping?.city || shipping?.country || '—'}
          </div>
        </div>
      </div>

      {/* Middle section: shipping details + action button */}
      <div className="mt-4 grid grid-cols-2 gap-4">

        {/* Shipping address details */}
        <div>
          <div className="text-sm text-gray-500">Shipping address</div>

          <div className="mt-1 text-sm">
            {shipping?.details ||
              shipping?.addressLine ||
              shipping?.street ||
              '—'}
          </div>

          <div className="text-sm text-gray-500 mt-1">
            Phone: {phone || '—'}
          </div>
        </div>

        {/* Expand / collapse order items */}
        <div className="flex flex-col items-end justify-between">
          <button
            onClick={() => setOpen((prev) => !prev)}
            className="bg-black text-white px-4 py-2 rounded cursor-pointer"
          >
            {open ? 'Hide items' : 'View order items'}
          </button>
        </div>
      </div>

      {/* Expanded list of products inside this order */}
      {open && (
        <div className="mt-4 border-t pt-4">
          <div className="flex flex-col gap-3">

            {Array.isArray(items) && items.length > 0 ? (
              items.map((item: any, index: number) => {
                const imageSrc =
                  typeof item.image === 'string'
                    ? item.image
                    : item.image?.url || item.image?.path

                const quantity = item.quantity || item.qty || 1
                const linePrice = (item.price || item.unitPrice || 0) * quantity

                return (
                  <div
                    key={item._id || item.id || index}
                    className="flex items-center gap-3"
                  >

                    {/* Small product thumbnail */}
                    <div className="w-12 h-12 bg-gray-100 flex-shrink-0 overflow-hidden">
                      {item.image ? (
                        <img
                          src={imageSrc}
                          alt={item.title || item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          No
                        </div>
                      )}
                    </div>

                    {/* Product name + quantity */}
                    <div className="flex-1">
                      <div className="font-medium">
                        {item.title || item.name || item.productName}
                      </div>

                      <div className="text-sm text-gray-500">
                        Qty: {quantity}
                      </div>
                    </div>

                    {/* Item total */}
                    <div className="font-semibold">
                      {formatEGP(linePrice)}
                    </div>
                  </div>
                )
              })
            ) : (
              <div className="text-sm text-gray-500">No items available</div>
            )}

          </div>
        </div>
      )}

      {/* Small footer note for last update time */}
      <div className="absolute right-3 bottom-3 text-xs text-gray-500">
        Last updated: {fmtDate(updated)}
      </div>
    </div>
  )
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([])
  const token =
    typeof window !== 'undefined'
      ? localStorage.getItem('token') || undefined
      : undefined

  useEffect(() => {
    let mounted = true

    getUserOrders(token)
      .then((res: any) => {
        if (!mounted) return

        const list = res?.data || res?.orders || res || []
        setOrders(Array.isArray(list) ? list : [])
      })
      .catch(() => {
        if (!mounted) return
        setOrders([])
      })

    return () => {
      mounted = false
    }
  }, [token])

  return (
    <main className="max-w-6xl mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-6 uppercase tracking-wide">
        Your Orders
      </h1>

      {/* Empty state when user has no orders */}
      {orders.length === 0 ? (
        <p className="text-gray-500 p-6">
          No orders found. Place an order first.
        </p>
      ) : (
        <div className="flex flex-col gap-6">

          {/* Convert raw API response into a cleaner shape before rendering */}
          {orders.map((order: any) => {
            const id = order._id || order.id || order.orderId || 'unknown'
            const orderNum = id

            const created =
              order.createdAt ||
              order.createdAtDate ||
              order.date ||
              order.orderDate

            const updated =
              order.updatedAt ||
              order.updated ||
              order.lastUpdated

            const total = getTotalFromOrder(order)

            const paymentMethod =
              order.paymentMethod ||
              order.payment ||
              (order.isPaid ? 'card' : 'unknown')

            const paid =
              order.isPaid ||
              order.paid ||
              order.paymentStatus === 'paid' ||
              false

            const delivered =
              order.isDelivered ||
              order.delivered ||
              order.deliveryStatus === 'delivered' ||
              false

            const shipping = order.shippingAddress || order.address || {}

            const phone =
              shipping?.phone ||
              shipping?.mobile ||
              shipping?.tel ||
              shipping?.phoneNumber ||
              ''

            const items = getItemsFromOrder(order)

            return (
              <OrderCard
                key={orderNum}
                order={{
                  orderNum,
                  created,
                  updated,
                  total,
                  paymentMethod,
                  paid,
                  delivered,
                  shipping,
                  phone,
                  items,
                }}
              />
            )
          })}

        </div>
      )}
    </main>
  )
}