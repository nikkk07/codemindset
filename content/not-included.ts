/**
 * "What's not included": third-party costs a buyer should expect, listed in every quote.
 * Facts only (sources: Google Play Console help, Apple Developer Program, Meta pricing pages,
 * as cited in content/guides.ts). Keep in step with the guides when providers change prices.
 */
export const notIncluded: Record<string, string[]> = {
  'website-development': [
    'Your domain name and hosting plan, bought in your name',
    'Paid themes, plugins or Shopify apps, only if your site needs them',
    'Payment gateway fees (for example Razorpay), charged per transaction',
  ],
  'mobile-app-development': [
    'Google Play developer account: US$25, one time',
    'Apple Developer Program: US$99 a year, for iPhone apps',
    'Cloud hosting and any paid services the app uses',
  ],
  'ai-chatbots-automation': [
    'Meta’s WhatsApp message charges, billed by Meta per message type',
    'Your WhatsApp provider’s monthly fee, if you use one',
    'AI model usage (for example OpenAI), billed by how much it is used',
  ],
  'crm-whatsapp-integration': [
    'Your CRM subscription (Zoho and HubSpot also have free plans for a few users)',
    'Meta’s WhatsApp message charges, billed by Meta per message type',
    'Payment gateway or accounting software subscriptions',
  ],
  'seo-services': [
    'Ad spend on Google Ads or Meta Ads, if you choose to advertise',
    'Paid listings or directories, only if you choose them',
  ],
};
