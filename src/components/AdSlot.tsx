"use client"

import { useEffect, useRef, useState } from 'react'
import { siteConfig } from '@/config/siteConfig'

export type AdSlotName = keyof typeof siteConfig.ads.slots

/**
 * Fixed-height variants. The container always reserves the height of the biggest ad the unit can serve,
 * so the page never jumps when the ad arrives (Core Web Vitals: layout shift).
 */
const VARIANTS = {
  /** Horizontal banner: 320×50/100 on phones, 728×90 / 970×90 on desktop */
  banner: { format: 'horizontal', layout: undefined, box: 'min-h-[100px] md:min-h-[110px]', dev: 'banner (320×100 → 970×90)' },
  /** Medium rectangle 300×250 / 336×280 */
  rectangle: { format: 'rectangle', layout: undefined, box: 'min-h-[280px]', dev: 'rectangle (300×250)' },
  /** In-article fluid unit — sits between article content */
  inArticle: { format: 'fluid', layout: 'in-article', box: 'min-h-[250px]', dev: 'in-article (fluid)' },
} as const

type Variant = keyof typeof VARIANTS

type AdsWindow = Window & { adsbygoogle?: unknown[] }

/**
 * One AdSense display slot.
 *  - Production + slot ID set  → real ad, loaded lazily when it is about to scroll into view.
 *  - Production + no slot ID   → renders nothing (no empty gap).
 *  - Development               → dashed placeholder showing the size, so layouts can be checked without serving ads.
 *  - If Google returns no ad ("unfilled") the whole slot collapses.
 * Never place a slot near buttons or form controls (AdSense accidental-click policy) and never on
 * checkout / order / account pages.
 */
export function AdSlot({ name, variant = 'banner', className = '' }: { name: AdSlotName; variant?: Variant; className?: string }) {
  const { enabled, client, slots } = siteConfig.ads
  const slotId = slots[name]
  const isProd = process.env.NODE_ENV === 'production'
  const live = enabled && isProd && !!slotId
  const showPlaceholder = enabled && !isProd

  const boxRef = useRef<HTMLDivElement | null>(null)
  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => {
    if (!live) return
    const box = boxRef.current
    if (!box) return

    let pushed = false
    let statusObserver: MutationObserver | null = null

    const load = () => {
      if (pushed) return
      pushed = true
      const ins = box.querySelector('ins.adsbygoogle')
      if (!ins) return
      // Google marks the element when it had nothing to show — give the space back
      statusObserver = new MutationObserver(() => {
        if (ins.getAttribute('data-ad-status') === 'unfilled') setCollapsed(true)
      })
      statusObserver.observe(ins, { attributes: true, attributeFilter: ['data-ad-status'] })
      try {
        const w = window as AdsWindow
        ;(w.adsbygoogle = w.adsbygoogle || []).push({})
      } catch {
        // ad blocker or script not loaded — leave the reserved box as is
      }
    }

    // Lazy: only request the ad shortly before it scrolls into view
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          load()
          io.disconnect()
        }
      },
      { rootMargin: '400px 0px' },
    )
    io.observe(box)

    return () => {
      io.disconnect()
      statusObserver?.disconnect()
    }
  }, [live])

  if (!live && !showPlaceholder) return null
  if (collapsed) return null

  const v = VARIANTS[variant]

  return (
    <aside aria-label="Advertisement" className={`mx-auto my-8 w-full max-w-[970px] ${className}`}>
      <p className="mb-1 text-center text-[10px] font-medium uppercase tracking-[0.18em] text-gray-400 dark:text-neutral-500">
        Advertisement
      </p>
      <div ref={boxRef} className={`${v.box} flex w-full items-center justify-center overflow-hidden`}>
        {live ? (
          <ins
            className="adsbygoogle"
            style={{ display: 'block', width: '100%' }}
            data-ad-client={client}
            data-ad-slot={slotId}
            data-ad-format={v.format}
            data-ad-layout={v.layout}
            data-full-width-responsive={variant === 'inArticle' ? undefined : 'true'}
          />
        ) : (
          <div className="flex w-full self-stretch items-center justify-center rounded-md border border-dashed border-gray-300 text-xs text-gray-400 dark:border-neutral-700 dark:text-neutral-500">
            Ad slot “{name}” · {v.dev} — dev placeholder, hidden in production
          </div>
        )}
      </div>
    </aside>
  )
}
