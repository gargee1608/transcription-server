export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ')
}

export const panel =
  'rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(16,36,69,0.04)]'
