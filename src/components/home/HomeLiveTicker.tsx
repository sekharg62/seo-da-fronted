"use client";

import { BadgeCheck, CheckCircle2, Receipt, Rocket, type LucideIcon } from 'lucide-react'
import { useLanguage } from '@/context/LanguageContext'
import type { LiveEventDto } from '@/lib/catalog'

/** Shown when the API is unreachable, so the hero never renders an empty box. */
const FALLBACK_EVENTS: LiveEventDto[] = [
  { id: 1, engText: 'Order confirmed', benText: 'অর্ডার কনফার্ম' },
  { id: 2, engText: 'Payment verified', benText: 'পেমেন্ট ভেরিফাই' },
  { id: 3, engText: 'Access delivered', benText: 'অ্যাক্সেস ডেলিভারি' },
  { id: 4, engText: 'Invoice & bill provided', benText: 'ইনভয়েস ও বিল প্রদান' },
]

/** Chip looks, cycled by position (the data only carries text). */
const CHIP_STYLES: Array<{ Icon: LucideIcon; className: string }> = [
  {
    Icon: CheckCircle2,
    className: 'bg-amber-500/15 text-amber-900 ring-amber-500/30 dark:bg-amber-500/20 dark:text-amber-50 dark:ring-amber-400/35',
  },
  {
    Icon: BadgeCheck,
    className: 'bg-orange-500/15 text-orange-900 ring-orange-500/30 dark:bg-orange-500/20 dark:text-orange-50 dark:ring-orange-400/35',
  },
  {
    Icon: Rocket,
    className: 'bg-violet-500/15 text-violet-900 ring-violet-500/30 dark:bg-violet-500/20 dark:text-violet-50 dark:ring-violet-400/35',
  },
  {
    Icon: Receipt,
    className: 'bg-amber-500/15 text-amber-950 ring-amber-500/30 dark:bg-amber-500/20 dark:text-amber-50 dark:ring-amber-400/35',
  },
]

/** Each half of the loop needs enough chips to be wider than the box, or a gap shows. */
const MIN_CHIPS_PER_LOOP = 6
/** Seconds per chip — keeps the reading speed the same whatever the number of items. */
const SECONDS_PER_CHIP = 3.5

type Props = {
  /** From the API; undefined = API failed (use fallback), [] = admin removed all (hide the box). */
  events?: LiveEventDto[]
}

/**
 * "Live updates" box in the hero: an infinite marquee of status chips managed in admin.
 * - Screen readers get a plain list; the moving copy is aria-hidden.
 * - Pauses on hover / keyboard focus; no motion with prefers-reduced-motion (chips wrap instead).
 */
export function HomeLiveTicker({ events }: Props) {
  const { t, language } = useLanguage()
  const items = (events ?? FALLBACK_EVENTS).filter((e) => e.engText?.trim() || e.benText?.trim())
  if (items.length === 0) return null

  const label = (e: LiveEventDto) => (language === 'bn' ? e.benText || e.engText : e.engText || e.benText)

  // Repeat the list so one loop is wide enough, then render that loop twice for a seamless -50% scroll
  const repeats = Math.max(1, Math.ceil(MIN_CHIPS_PER_LOOP / items.length))
  const loop = Array.from({ length: repeats }, () => items).flat()
  const duration = `${Math.round(loop.length * SECONDS_PER_CHIP)}s`

  return (
    <section
      aria-labelledby="home-live-updates"
      className="mt-2 min-w-0 rounded-lg border border-gray-200/70 bg-slate-50/70 p-2.5 dark:border-neutral-700/70 dark:bg-[#0f0f0f] sm:mt-3 sm:rounded-xl sm:p-3"
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id="home-live-updates"
          className="text-[10px] font-semibold uppercase tracking-widest text-gray-500 dark:text-neutral-400 sm:text-[11px]"
        >
          {t('homeStatUpdatesLabel')}
        </h2>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300 sm:py-1 sm:text-[11px]">
          <span className="relative flex h-1.5 w-1.5" aria-hidden>
            <span className="da-live-ping absolute inline-flex h-full w-full rounded-full bg-amber-500 opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-amber-500" />
          </span>
          {t('homeStatUpdatesBadge')}
        </span>
      </div>

      {/* Accessible copy */}
      <ul className="sr-only">
        {items.map((e) => (
          <li key={e.id}>{label(e)}</li>
        ))}
      </ul>

      {/* Visual marquee */}
      <div className="da-live-ticker mt-2 min-w-0 overflow-hidden py-0.5" aria-hidden>
        <div className="da-live-track inline-flex items-center whitespace-nowrap" style={{ animationDuration: duration }}>
          {[0, 1].map((copy) => (
            <div key={copy} className="da-live-copy inline-flex items-center gap-2 pr-2 sm:gap-3 sm:pr-3">
              {loop.map((e, i) => {
                const { Icon, className } = CHIP_STYLES[(i % items.length) % CHIP_STYLES.length]
                return (
                  <span
                    key={`${copy}-${i}-${e.id}`}
                    className={`${i >= items.length ? 'da-live-dup ' : ''}inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold leading-none shadow-sm ring-1 backdrop-blur-sm sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-[11px] ${className}`}
                  >
                    <Icon className="h-3 w-3 shrink-0 opacity-95 sm:h-3.5 sm:w-3.5" />
                    <span className="max-w-[12rem] truncate">{label(e)}</span>
                  </span>
                )
              })}
            </div>
          ))}
        </div>
      </div>

      <style>{`
        .da-live-ticker {
          -webkit-mask-image: linear-gradient(to right, transparent, #000 1.25rem, #000 calc(100% - 1.25rem), transparent);
          mask-image: linear-gradient(to right, transparent, #000 1.25rem, #000 calc(100% - 1.25rem), transparent);
        }
        .da-live-track {
          animation-name: da-live-marquee;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
          will-change: transform;
        }
        .da-live-ticker:hover .da-live-track { animation-play-state: paused; }
        @keyframes da-live-marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        .da-live-ping { animation: da-live-ping 1.6s cubic-bezier(0, 0, 0.2, 1) infinite; }
        @keyframes da-live-ping {
          75%, 100% { transform: scale(2.2); opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .da-live-ticker { -webkit-mask-image: none; mask-image: none; }
          .da-live-track { animation: none; white-space: normal; display: block; }
          .da-live-copy { flex-wrap: wrap; }
          .da-live-copy + .da-live-copy { display: none; }
          .da-live-dup { display: none !important; }
          .da-live-ping { animation: none; }
        }
      `}</style>
    </section>
  )
}
