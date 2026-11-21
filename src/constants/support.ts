/**
 * Centralized Support Configuration
 *
 * Everything the FeedFableModal reads comes from this single object.
 */
export const SUPPORT_CONFIG = {
  /** Razorpay Payment Page URL (India — UPI / Card / Netbanking) */
  razorpayPageUrl: 'https://razorpay.me/@fabletypestudio',

  /** Global support link (Buy Me a Coffee / Ko-fi) */
  globalSupportUrl: 'https://buymeacoffee.com/fabletype.studio',
} as const;
