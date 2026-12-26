export const SHOP_CONFIG = {
  name: process.env.NEXT_PUBLIC_SHOP_NAME?.trim() || "GlowSign",
  tagline: "Flex Printing & Signage",
  whatsappNumber:
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "") || "91123456789",
} as const;
