import { apiClient } from './apiClient'

export type PostOrderFormPayload = {
  name: string
  phone: string
  email: string
  paymentMethod: string
  transactionId: string
  /** Required by the API for bkash / nagad / rocket / binance */
  userPaymentMethodNumber?: string
  price: number | string
  serviceId?: string
  serviceName?: string
}

export type ServiceDto = {
  id: string
  slug: string
  name: string
  description?: string | null
  /** One–two line summary set in admin */
  shortDesc?: string | null
  /** Full details (only in the product detail response) */
  longDesc?: string | null
  imgUrl?: string | null
  price: number | string
  isActive: boolean
  categoryId?: string | null
  createdAt: string
  updatedAt: string
  isTrending?: boolean
  order?: number
  /** Overall rating 1.0–5.0 (Decimal → arrives as a string); null = hidden */
  rating?: number | string | null
  /** Total number of ratings */
  ratingCount?: number
}

// for post order form
export async function GetServicesList(): Promise<ServiceDto[]> {
  const res = await apiClient.get(`/api/public/services-list`)
  return res.data;
}

/** Public service detail by slug, e.g. `chatgpt-4382d1` → `/api/public/service-details/chatgpt-4382d1` */
export async function fetchServiceDetailsBySlug(slug: string): Promise<ServiceDto> {
  const res = await apiClient.get<ServiceDto>(
    `/api/public/service-details/${encodeURIComponent(slug)}`,
  )
  return res.data;
}

// Public — no auth token needed
export async function postOrderForm(payload: PostOrderFormPayload) {
  const res = await apiClient.post(`/api/public/post-order-form`, payload)
  return res.data
}
