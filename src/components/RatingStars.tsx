'use client'

import { Star } from 'lucide-react'
import { useLanguage } from '@/context/LanguageContext'

/** Parses the API rating (Decimal → string). Returns null when there is no valid 1–5 rating. */
export function ratingValue(rating: number | string | null | undefined): number | null {
  if (rating === null || rating === undefined || rating === '') return null
  const n = Number(rating)
  return Number.isFinite(n) && n >= 1 && n <= 5 ? Math.round(n * 10) / 10 : null
}

type Props = {
  rating: number | string | null | undefined
  count?: number | null
  size?: 'sm' | 'md'
  className?: string
}

/** ★★★★☆ 4.9 (120 ratings). Renders nothing when the service has no rating. */
export function RatingStars({ rating, count, size = 'sm', className = '' }: Props) {
  const { language } = useLanguage()
  const value = ratingValue(rating)
  if (value === null) return null

  const total = Math.max(0, Math.trunc(Number(count) || 0))
  const bn = language === 'bn'
  // Latin digits on purpose: the Bangla ৪ looks like an 8, so "৪.৬" would read as 8.6 out of 5
  const valueText = value.toFixed(1)
  const countText = total > 0 ? total.toLocaleString('en-US') : ''
  const label = bn
    ? `৫-এর মধ্যে ${valueText} রেটিং${total ? `, ${countText}টি রেটিং` : ''}`
    : `Rated ${valueText} out of 5${total ? `, ${countText} ${total === 1 ? 'rating' : 'ratings'}` : ''}`

  const star = size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5'
  const text = size === 'md' ? 'text-sm' : 'text-xs'

  return (
    <div className={`flex items-center gap-1.5 ${text} ${className}`} role="img" aria-label={label}>
      <span className="flex" aria-hidden>
        {[0, 1, 2, 3, 4].map((i) => {
          const fill = Math.min(1, Math.max(0, value - i)) * 100
          return (
            <span key={i} className={`relative ${star}`}>
              <Star className={`absolute inset-0 ${star} text-gray-300 dark:text-neutral-600`} />
              <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill}%` }}>
                <Star className={`${star} fill-amber-400 text-amber-400`} />
              </span>
            </span>
          )
        })}
      </span>
      <span aria-hidden className="font-semibold tabular-nums text-gray-900 dark:text-neutral-100">{valueText}</span>
      {total > 0 && (
        <span aria-hidden className="tabular-nums text-gray-500 dark:text-neutral-400">
          ({countText}{size === 'md' ? (bn ? ' রেটিং' : total === 1 ? ' rating' : ' ratings') : ''})
        </span>
      )}
    </div>
  )
}
