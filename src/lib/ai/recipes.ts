// Recipe templates — structured starting points for the prompt panel.
// Each recipe is a pre-written prompt that seeds the textarea so the user
// never stares at a blank box. Clicking a chip fills the prompt.

export interface Recipe {
  readonly id: string
  readonly label: string
  readonly icon: string
  readonly prompt: string
}

export const RECIPES: readonly Recipe[] = [
  {
    id: 'landing',
    label: 'Landing page',
    icon: '◳',
    prompt: 'A marketing landing page for a SaaS product called Nova. Hero with headline, subhead, and CTA. Three-column features grid. Clean, modern style.',
  },
  {
    id: 'pricing',
    label: 'Pricing',
    icon: '$',
    prompt: 'A pricing page with three tiers: Starter $0, Pro $29/mo, Business $79/mo. Each tier lists its features. Highlight the Pro plan.',
  },
  {
    id: 'features',
    label: 'Feature grid',
    icon: '⊞',
    prompt: 'A feature grid showcasing six product capabilities. Each card has a title and one-line description. Two-column layout, minimal style.',
  },
  {
    id: 'newsletter',
    label: 'Newsletter signup',
    icon: '✉',
    prompt: 'A newsletter signup section. Headline, one-line value prop, email input, and subscribe button. Centered, playful style.',
  },
  {
    id: 'testimonials',
    label: 'Testimonials',
    icon: '★',
    prompt: 'A testimonial section with three customer quotes. Each card has the quote, author name, and role. Three-column grid, bold style.',
  },
]
