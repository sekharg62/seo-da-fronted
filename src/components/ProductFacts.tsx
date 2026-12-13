/** One row of the admin-managed "Product facts" panel (Service.productFacts). */
export type ProductFact = { key: string; value: string; keyBn?: string; valueBn?: string }

/** Keeps only well-formed rows (the API validates, but the JSON column is loosely typed). */
export function productFactsOf(raw: unknown): ProductFact[] {
  if (!Array.isArray(raw)) return []
  return raw.filter(
    (r): r is ProductFact =>
      typeof r === 'object' && r !== null && typeof (r as ProductFact).key === 'string' && typeof (r as ProductFact).value === 'string' &&
      !!(r as ProductFact).key.trim() && !!(r as ProductFact).value.trim(),
  )
}

/**
 * Two-column "Label: value" panel shown on the product page.
 * Bangla text is used when filled in, otherwise English. A "Validity" row shows the selected plan.
 */
export function ProductFacts({
  facts,
  language,
  validityOverride,
  title,
}: {
  facts: ProductFact[]
  language: 'en' | 'bn'
  /** e.g. "3 Months" for the plan the customer picked */
  validityOverride?: string
  /** Accessible name for the panel */
  title: string
}) {
  if (facts.length === 0) return null
  const bn = language === 'bn'
  return (
    <section aria-label={title} className="rounded-2xl border border-gray-200 bg-white px-5 py-2 shadow-sm dark:border-neutral-800 dark:bg-[#0f0f0f] sm:px-6">
      <dl className="grid gap-x-10 sm:grid-cols-2">
        {facts.map((f) => {
          const isValidity = f.key.trim().toLowerCase() === 'validity'
          const label = (bn && f.keyBn?.trim()) || f.key
          const value = (isValidity && validityOverride) || (bn && f.valueBn?.trim()) || f.value
          return (
            <div key={f.key} className="flex items-baseline gap-2 border-b border-gray-100 py-3 text-sm last:border-b-0 dark:border-neutral-800 sm:[&:nth-last-child(2):nth-child(odd)]:border-b-0">
              <dt className="shrink-0 font-semibold text-gray-900 dark:text-neutral-100">{label}:</dt>
              <dd className="min-w-0 break-words text-gray-600 dark:text-neutral-300">{value}</dd>
            </div>
          )
        })}
      </dl>
    </section>
  )
}
