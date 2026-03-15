import Link from 'next/link'
import AddToCartButton from './AddToCartButton'
import AddToWishlistButton from './AddToWishlistButton'

type Product = {
  _id: string
  title: string
  image?: string
  images?: Array<string | { url?: string; path?: string }>
  price?: number
  brand?: any
  category?: any
  ratingsAverage?: number
  ratingsCount?: number
  reviews?: any
}

async function getProducts(): Promise<Product[]> {
  const res = await fetch('https://ecommerce.routemisr.com/api/v1/products')
  if (!res.ok) return []
  const json = await res.json()
  return json?.data || []
}

export default async function ProductsPage() {
  const products = await getProducts()

  return (
    <main className="max-w-7xl mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-4">Products</h1>

      {products.length === 0 ? (
        <p className="text-gray-500">No products available.</p>
      ) : (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
          suppressHydrationWarning
        >
          {products.map((product) => {
            // Try to get a usable image from either `image` or the first item in `images`
            const imageCandidate =
              typeof product.image === 'string'
                ? product.image
                : Array.isArray(product.images)
                ? product.images[0] &&
                  (typeof product.images[0] === 'string'
                    ? product.images[0]
                    : product.images[0].url || product.images[0].path)
                : null

            // Make sure the image works whether the API returns full URLs or relative paths
            const imageSrc = imageCandidate
              ? imageCandidate.startsWith('http')
                ? imageCandidate
                : `https://ecommerce.routemisr.com/${imageCandidate}`
              : null

            // Some API fields may come in slightly different shapes, so we normalize them here
            const brandName =
              (product as any).brand?.name ||
              (product as any).brand ||
              (product as any).brandName ||
              ''

            const categoryName =
              (product as any).category?.name ||
              (product as any).category ||
              ''

            const rating =
              (product as any).ratingsAverage ??
              (product as any).rating ??
              (product as any).avgRating ??
              (product as any).ratingAverage ??
              0

            const reviewsCount =
              (product as any).ratingsCount ??
              (product as any).reviews?.length ??
              (product as any).reviewsCount ??
              (product as any).reviewCount ??
              (product as any).numReviews ??
              (product as any).review_count ??
              0

            const priceText =
              product.price != null
                ? `EGP ${Number(product.price).toFixed(2)}`
                : ''

            return (
              <div
                key={product._id}
                className="border rounded overflow-hidden flex flex-col"
                suppressHydrationWarning
              >

                {/* Product card body (clickable area) */}
                <Link href={`/products/${product._id}`} className="group block flex-1">

                  {/* Product image */}
                  <div className="h-56 bg-gray-100 overflow-hidden">
                    {imageSrc ? (
                      <img
                        src={imageSrc}
                        alt={product.title}
                        className="w-full h-full object-cover transform group-hover:scale-105 transition"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        No image
                      </div>
                    )}
                  </div>

                  {/* Product details */}
                  <div className="p-4">

                    {/* Brand name (if available) */}
                    {brandName && (
                      <div className="text-sm text-gray-500">{brandName}</div>
                    )}

                    {/* Product title */}
                    <h3 className="font-medium mt-1 truncate">
                      {product.title}
                    </h3>

                    {/* Category name (if available) */}
                    {categoryName && (
                      <div className="text-sm text-gray-500 mt-1">
                        {categoryName}
                      </div>
                    )}

                    {/* Rating stars + review count */}
                    <div className="flex items-center gap-2 mt-2 text-sm text-gray-600">
                      <div className="flex items-center gap-0.5 text-sm">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <span
                            key={star}
                            className={
                              star <= Math.round(rating)
                                ? 'text-yellow-400'
                                : 'text-gray-300'
                            }
                            aria-hidden
                          >
                            ★
                          </span>
                        ))}
                      </div>

                      <div>({reviewsCount})</div>
                    </div>

                    {/* Product price */}
                    <div className="mt-3 text-lg font-semibold">
                      {priceText}
                    </div>
                  </div>
                </Link>

                {/* Product actions */}
                <div className="p-3 flex gap-3">

                  {/* Add to cart button */}
                  <div className="flex-1">
                    <AddToCartButton
                      productId={product._id}
                      className="w-full"
                      product={{
                        title: product.title,
                        price: product.price,
                        image: imageSrc || undefined,
                      }}
                    />
                  </div>

                  {/* Add to wishlist button */}
                  <div className="flex items-center">
                    <AddToWishlistButton productId={product._id} />
                  </div>
                </div>

              </div>
            )
          })}
        </div>
      )}
    </main>
  )
}