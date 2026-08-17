// Entity extraction — pull structure out of a natural-language prompt.
// The mock generator uses this to build IR that reflects what the user asked for,
// not a static template. This is what makes generation feel real offline.

export interface ExtractedEntity {
  productName: string
  tagline: string
  features: string[]
  style: 'bold' | 'minimal' | 'playful'
  hasPricing: boolean
  hasTestimonials: boolean
  hasCta: boolean
}

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'for', 'to', 'and', 'or', 'with', 'that', 'this',
  'page', 'app', 'site', 'website', 'landing', 'marketing', 'homepage',
  'build', 'create', 'make', 'generate', 'me', 'my', 'our', 'called',
  'named', 'like', 'such', 'want', 'need', 'showing', 'about',
])

/**
 * Extract a product name from the prompt.
 * Looks for patterns like "called X", "named X", "for X", or uses the first
 * meaningful noun phrase.
 */
function extractProductName(text: string): string {
  // "called X" / "named X"
  const calledMatch = text.match(/(?:called|named)\s+([A-Z][a-zA-Z0-9]+)/)
  if (calledMatch?.[1]) return calledMatch[1]

  // "for X" where X is capitalized
  const forMatch = text.match(/for\s+([A-Z][a-zA-Z0-9]+)/)
  if (forMatch?.[1]) return forMatch[1]

  // First capitalized word that's not a stop word
  const words = text.split(/\s+/)
  for (const w of words) {
    const clean = w.replace(/[^a-zA-Z0-9]/g, '')
    if (clean.length > 1 && /^[A-Z]/.test(clean) && !STOP_WORDS.has(clean.toLowerCase())) {
      return clean
    }
  }

  return 'Your Product'
}

/**
 * Extract features from the prompt. Looks for comma-separated lists,
 * bullet patterns, or "with X, Y, Z" constructions.
 */
function extractFeatures(text: string): string[] {
  const lower = text.toLowerCase()

  // "with X, Y, Z" or "showing X, Y, Z"
  const withMatch = text.match(/(?:with|showing|featuring|including)\s+(.+?)(?:\.|$)/i)
  if (withMatch?.[1]) {
    const items = withMatch[1].split(/,|\band\b/).map(s => s.trim()).filter(s => s.length > 2)
    if (items.length >= 2) {
      return items.slice(0, 6).map(capitalize)
    }
  }

  // Comma-separated features after "features"
  const featMatch = text.match(/features?\s*:?\s*(.+?)(?:\.|$)/i)
  if (featMatch?.[1]) {
    const items = featMatch[1].split(/,|\band\b/).map(s => s.trim()).filter(s => s.length > 2)
    if (items.length >= 2) {
      return items.slice(0, 6).map(capitalize)
    }
  }

  return ['Fast by default', 'Easy to customize', 'Built for teams']
}

/**
 * Detect style preference from prompt keywords.
 */
function detectStyle(text: string): 'bold' | 'minimal' | 'playful' {
  const lower = text.toLowerCase()
  if (lower.includes('minimal') || lower.includes('clean') || lower.includes('simple')) return 'minimal'
  if (lower.includes('playful') || lower.includes('fun') || lower.includes('colorful')) return 'playful'
  return 'bold'
}

/**
 * Generate a tagline from the product name and prompt.
 */
function generateTagline(productName: string, text: string): string {
  const lower = text.toLowerCase()

  // If the prompt contains a tagline-like phrase after a dash or colon
  const taglineMatch = text.match(/[—:–-]\s*(.+?)(?:\.|$)/)
  if (taglineMatch?.[1]) return taglineMatch[1].trim()

  // Context-aware taglines
  if (lower.includes('piano') || lower.includes('music')) return 'Learn music, your way.'
  if (lower.includes('fitness') || lower.includes('health')) return 'Your body, upgraded.'
  if (lower.includes('finance') || lower.includes('money') || lower.includes('bank')) return 'Money, simplified.'
  if (lower.includes('travel')) return 'Go further, stress less.'
  if (lower.includes('food') || lower.includes('recipe') || lower.includes('cook')) return 'Taste the difference.'
  if (lower.includes('photo') || lower.includes('camera')) return 'Capture what matters.'
  if (lower.includes('chat') || lower.includes('message') || lower.includes('social')) return 'Stay connected.'
  if (lower.includes('code') || lower.includes('developer') || lower.includes('tool')) return 'Ship faster, debug less.'

  return `The modern way to ${lower.includes('app') ? 'work' : 'get things done'}.`
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

/**
 * Main extraction entry point. Turns a prompt into structured entities
 * that the mock generator can use to build dynamic IR.
 */
export function extractEntities(text: string): ExtractedEntity {
  const productName = extractProductName(text)
  const tagline = generateTagline(productName, text)
  const features = extractFeatures(text)
  const style = detectStyle(text)
  const lower = text.toLowerCase()

  return {
    productName,
    tagline,
    features,
    style,
    hasPricing: lower.includes('pricing') || lower.includes('price') || lower.includes('plan'),
    hasTestimonials: lower.includes('testimonial') || lower.includes('review') || lower.includes('social proof'),
    hasCta: true,
  }
}
