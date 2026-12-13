export type ServicePlanDto = {
  id: string
  serviceId: string
  months: number
  /** Free text set in admin, e.g. "Mobile", "PC", "TV"; "" = no device choice */
  deviceType?: string
  sharedPrice: number | string | null
  personalPrice: number | string | null
  createdAt: string
  updatedAt: string
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || '';

export async function fetchServicePlans(serviceId?: string): Promise<ServicePlanDto[]> {
  try {
    const query = serviceId ? `?serviceId=${encodeURIComponent(serviceId)}` : ''
    const res = await fetch(`${API_BASE_URL}/api/public/service-plans${query}`)
    if (!res.ok) {
      throw new Error(`Failed to fetch service plans: ${res.statusText}`)
    }
    return res.json()
  } catch (error) {
    console.error("Failed to fetch service plans:", error)
    throw error
  }
}
