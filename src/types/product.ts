export type Product = {
  id: string
  identifier: string
  barcode: string
  name: string
  description: string
  price: number
  offer_percentage: number
  available: boolean
  active: boolean
  stock?: number
  stock_minimo?: number
  created_at: string
  updated_at: string
}

export type ProductImage = {
  id: string
  product_id: string
  image_url: string
  is_primary: boolean
  created_at: string
}

export type ProductWithImages = Product & {
  product_images?: Pick<ProductImage, 'image_url' | 'is_primary'>[]
}
