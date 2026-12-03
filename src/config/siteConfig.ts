/**
 * Static site / company details — single place to edit branding, contact, and checkout payment numbers.
 * Import from components (e.g. Navbar, Footer, layout) instead of hardcoding.
 */

export function formatWhatsappLocalFromDigits(whatsappDigits: string): string {
  const d = whatsappDigits.replace(/\D/g, '')
  if (d.startsWith('880') && d.length >= 12) return `0${d.slice(3)}`
  return whatsappDigits
}

export const siteConfig = {
  /** Shown in header, footer, and logo alt text */
  websiteName: 'DigitalAccess BD',
  /** Copyright and legal-style name */
  companyName: 'DigitalAccess BD',

  contact: {
    email: 'daccessbd@gmail.com',
    /** Human-readable phone (footer, etc.) */
    phoneDisplay: '+880 1521-585818',
    /** Use in tel: links (digits / + as stored) */
    phoneTel: '+8801521585818',
    /** WhatsApp: digits only with country code, no + (for https://wa.me/…) */
    whatsappDigits: '8801521585818',
  },
  /**
   * Google AdSense. `client` is the publisher ID (also in the <head> script and public/ads.txt).
   * Each key in `slots` is an ad unit created in AdSense (Ads → By ad unit → Display ads): paste its
   * numeric "data-ad-slot" ID here. A slot with an empty ID renders NOTHING in production, so
   * there are no blank holes before the units exist. Set `enabled: false` to switch every slot off.
   */
  ads: {
    enabled: true,
    client: 'ca-pub-1023021696710879',
    slots: {
      /** Home page, between the blog and FAQ sections (banner) */
      homeMid: '',
      /** Shop page, below the product grid (banner) */
      shopBottom: '',
      /** Product page, below the details, above "You may also like" (banner) */
      productBottom: '',
      /** Blog list, below the posts (banner) */
      blogListBottom: '',
      /** Blog post, after the article (in-article) */
      blogPostEnd: '',
    },
  },
  /** Printable bill / receipt header (ConfirmOrder) */
  billing: {
    tagline: 'Premium Digital Subscriptions',
    addressLine: 'Dhaka, Bangladesh',
  },

  /** Public site URL — used for sitemap, robots, and canonical links */
  websiteUrl: 'https://www.digitalaccessda.com',

  /**
   * Receive-money numbers for checkout.
   */
  checkoutPayment: {
    bkash: {
      accountNumber: '01521585818',
      instructionKey: 'instructionsBkash',
      accountLabelKey: 'payToNumber',
      logoSrc: '/bikash.svg',
    },
    nagad: {
      accountNumber: '01751311438',
      instructionKey: 'instructionsNagad',
      accountLabelKey: 'payToNumber',
      logoSrc: '/nagad.png',
    },
    rocket: {
      accountNumber: '01751311438',
      instructionKey: 'instructionsRocket',
      accountLabelKey: 'payToNumber',
      logoSrc: '/rocket.webp',
    },
    binance: {
      /** Binance Pay ID */
      accountNumber: '1199695288',
      instructionKey: 'instructionsBinance',
      accountLabelKey: 'payToBinanceId',
      logoSrc: '/Binance_Logo.svg',
    },
  },

  social: {
    instagram: 'https://www.instagram.com/digitalaccessda/',
    messenger: 'https://m.me/digitalaccessda',
    youtube: 'https://www.youtube.com/@digitalaccessda',
    tiktok: 'https://www.tiktok.com/@digitalaccessda',
  },

  /** Credit line in footer */
  technologyPartner: {
    name: 'services.digitalaccessda.com',
    url: 'https://services.digitalaccessda.com/',
  },

  footerPaymentMethods: [
    { src: '/bikash.svg', altKey: 'paymentBkash' },
    { src: '/nagad.png', altKey: 'paymentNagad' },
    { src: '/rocket.webp', altKey: 'paymentRocket' },
    { src: '/Binance_Logo.svg', altKey: 'paymentBinance' },
  ],
} as const;

export type SiteConfig = typeof siteConfig;
