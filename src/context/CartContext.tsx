"use client"

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

const STORAGE_KEY = 'digitalaccess.cart'

export type CartItem = {
  serviceId: string
  /** One cart line per product + duration + device + account type (absent on older saved carts) */
  lineId?: string
  /** Chosen plan duration and device (absent on older saved carts) */
  months?: number
  deviceType?: string
  nameEn: string
  nameBn: string
  /** product image (absent for items saved before images were stored) */
  imgUrl?: string | null
  /** product slug, used to link back to the product page */
  slug?: string
  /** selected unit price (based on priceType) */
  offerPrice: number
  /** available plan prices */
  sharedPrice?: number
  personalPrice?: number
  /** which plan price is selected */
  priceType?: 'shared' | 'personal'
  quantity: number
  periodKey: 'month' | 'year'
}

type CartContextValue = {
  items: CartItem[]
  addItem: (item: Omit<CartItem, 'quantity'> & { quantity?: number }, options?: { openDrawer?: boolean }) => void
  /** `key` = cartLineKey(item) */
  updateQuantity: (key: string, quantity: number) => void
  removeItem: (key: string) => void
  totalItems: number
  totalAmount: number
  drawerOpen: boolean
  setDrawerOpen: (open: boolean) => void
  /** false until the cart has been restored from localStorage */
  hydrated: boolean
}

const CartContext = createContext<CartContextValue | undefined>(undefined)

/** Identity of a cart line (older saved carts have one line per product). */
export function cartLineKey(item: Pick<CartItem, 'lineId' | 'serviceId'>): string {
  return item.lineId ?? item.serviceId
}

function loadCart(): CartItem[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveCart(items: CartItem[]) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {
    // ignore
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read browser storage after mount so server and client markup match (no hydration mismatch)
    setItems(loadCart())
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted) saveCart(items)
  }, [items, mounted])

  function addItem(
    input: Omit<CartItem, 'quantity'> & { quantity?: number },
    options: { openDrawer?: boolean } = {},
  ) {
    const quantity = Math.max(1, input.quantity ?? 1)
    const key = cartLineKey(input)
    setItems((prev) => {
      const existing = prev.find((i) => cartLineKey(i) === key)
      if (existing) {
        // Same product + plan: merge quantity and refresh details (price/image may have changed)
        return prev.map((i) =>
          cartLineKey(i) === key
            ? { ...i, ...input, quantity: i.quantity + quantity }
            : i,
        )
      }
      return [...prev, { ...input, quantity }]
    })
    if (options.openDrawer !== false) setDrawerOpen(true)
  }

  function updateQuantity(key: string, quantity: number) {
    if (quantity < 1) {
      removeItem(key)
      return
    }
    setItems((prev) =>
      prev.map((i) =>
        cartLineKey(i) === key ? { ...i, quantity } : i,
      ),
    )
  }

  function removeItem(key: string) {
    setItems((prev) => prev.filter((i) => cartLineKey(i) !== key))
  }

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0)
  const totalAmount = items.reduce(
    (sum, i) => sum + i.offerPrice * i.quantity,
    0,
  )

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        updateQuantity,
        removeItem,
        totalItems,
        totalAmount,
        drawerOpen,
        setDrawerOpen,
        hydrated: mounted,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider')
  }
  return ctx
}
