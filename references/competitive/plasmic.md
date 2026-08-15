# Competitive Recon: Plasmic

**URL:** https://www.plasmic.app
**Repo:** https://github.com/plasmicapp/plasmic
**Model:** Open-source visual builder for React/Next.js/Gatsby/Remix
**Tier:** The closest competitor to valoric's core value prop.

## What it does

Plasmic is a visual page and content builder that plugs into existing codebases. It lets designers and content creators drag/drop React components to build landing pages, internal tools, and SaaS apps — while generating real, production-ready code.

## Data model (inferred)

```
Project
  ├─ Component[] (React components registered in Plasmic)
  │    ├─ Props (typed, with variants)
  │    ├─ Slots (composable children)
  │    ├─ State (composable state management)
  │    └─ Style (responsive layouts, arbitrary CSS)
  ├─ Page[] (visual arrangements of components)
  │    └─ Layout (flex/grid, responsive breakpoints)
  ├─ DesignSystem (tokens, components, master screens)
  └─ DataSource[] (REST, GraphQL, arbitrary backend)
```

**Key insight:** Plasmic separates the *component registry* (developer-defined React components) from the *visual arrangement* (designer-defined layouts). This is the "integrate with your codebase" moat.

## UX paradigm

- **Visual editor** — drag/drop components onto a canvas, edit props visually
- **Design guardrails** — restrict edits to approved components (B2B feature)
- **Figma import** — turn Figma designs into React code
- **Content management** — marketing edits copy/layout without developer involvement
- **Code export** — generates real React/Next.js code

## What valoric can learn

1. **Component registry pattern** — Let developers register custom components, let designers arrange them. This is the "integrate with your codebase" architecture.
2. **Design guardrails** — B2B feature: restrict what editors can change. Valoric's status workflow (draft→review→approved→shipped) is a different take on the same need.
3. **Content management as a use case** — Marketing teams editing landing pages is a concrete audience. Valoric's "small product teams who generate Svelte/HTML marketing pages" is the same wedge.
4. **Variants and slots** — Component composition model that scales. Valoric's IR needs equivalent expressiveness.

## What valoric does differently

| Dimension | Plasmic | Valoric |
|-----------|---------|---------|
| Code generation | React/Next.js | Svelte/HTML/SVG/PNG (multi-target) |
| Architecture | Cloud-hosted, server-side | Local-first, offline by default |
| Multiplayer | Limited (content editing) | Real-time simultaneous (core feature) |
| Data model | Component registry + visual arrangement | IR (typed node graph) is the single source of truth |
| Managed hosting | No (deploy anywhere) | Yes (B2B wedge: VPC, SSO, compliance) |
| Open source | Yes | Yes |

## The threat

Plasmic has product-market fit with the "marketing team editing React pages" use case. If they add real-time collaboration and self-hosted enterprise, they become a direct competitor. Valoric's differentiation is the IR-based local-first architecture + B2B managed hosting wedge.

## The opportunity

Plasmic proves the market. Valoric takes the same "visual builder that generates real code" value prop and adds what Plasmic lacks: local-first, real-time multiplayer, 1000x performance, and managed hosting. The IR is the technical differentiator — it makes multi-target emit possible (Plasmic is locked to React).
