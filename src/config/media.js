export const SUPABASE_IMAGES_BASE =
  'https://pgupxanugzldagyzzsia.supabase.co/storage/v1/object/public/images'

export function artUrl(motif) {
  return `${SUPABASE_IMAGES_BASE}/art/${motif}.png`
}

export const LOGO_URL = `${SUPABASE_IMAGES_BASE}/logo.png`
