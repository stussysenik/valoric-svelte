# Competitive Recon: Quant UX

**URL:** https://www.quant-ux.com
**Repo:** https://github.com/KlausSchaefern/quant-ux (open source)
**Model:** Open-source UX research, usability testing, and prototyping tool
**Tier:** Competition on the collaborative/prototyping surface; validation that open-source UX tools can be a business.

## What it does

Quant UX is a research-oriented environment for creating interactive prototypes, conducting user tests, and collecting data-driven insights. It combines visual prototyping with usability testing — heatmaps, A/B testing, screen recordings, drop-off analysis.

## Data model (inferred)

```
Project
  ├─ Screen[] (visual arrangements of UI elements)
  │    ├─ Widget[] (buttons, inputs, text, images)
  │    ├─ Interaction[] (tap, swipe, keyboard → transition)
  │    └─ Logic (variables, conditions, flows)
  ├─ DesignSystem (design tokens, components, master screens)
  ├─ TestCase[] (tasks for usability testing)
  ├─ Analytics (heatmaps, click paths, drop-off, screen recordings)
  └─ Team[] (owner, collaborator, viewer)
```

**Key insight:** Quant UX combines the *design* surface with the *testing* surface. You don't just prototype — you validate with real users and get quantitative data.

## UX paradigm

- **Visual designer** — draw app screens, add UI elements, connect them
- **Interactive prototypes** — animations, logic flows, form validation
- **Design systems** — design tokens, components, master screens
- **Usability testing** — create tasks, share links, collect analytics
- **Data-driven insights** — heatmaps, A/B testing, screen recordings, drop-off
- **Collaboration** — invite team members, stakeholders, clients
- **Self-hosting** — Docker deploy, cloud or on-prem

## What valoric can learn

1. **Prototype + test in one tool** — Quant UX doesn't just let you design; it lets you validate. Valoric's "generate, approve, and host" pitch is similar: don't just design, *ship and measure*.
2. **Design systems as a first-class feature** — Design tokens, components, master screens. Valoric's templates are a primitive version of this; the asset-graph's Library[] is the B2B evolution.
3. **Self-hosting is a feature** — Quant UX offers Docker deploy. This validates the "managed hosting / VPC" wedge in b2b-saas.md. Enterprise wants control.
4. **Open-source UX tools can be businesses** — Quant UX is open source but offers cloud hosting. Same model as valoric: free self-hosted → paid managed.

## What valoric does differently

| Dimension | Quant UX | Valoric |
|-----------|---------|---------|
| Primary use case | UX research + prototyping | Code generation + managed hosting |
| Output | Interactive prototype (link) | Real code (Svelte/HTML/SVG/PNG) |
| Collaboration | Share links, collect feedback | Real-time simultaneous editing |
| Testing | Built-in (heatmaps, A/B, recordings) | Not yet (deferred) |
| Architecture | Docker, self-hosted | Local-first, offline by default |
| Data model | Screens + widgets + interactions | IR (typed node graph) is the single source of truth |
| Managed hosting | Docker (self-serve) | Full managed (B2B wedge) |

## The threat

Quant UX is open-source and self-hostable, which validates both the "open-source UX tool" market and the "self-hosted enterprise" wedge. If they add code generation, they become a direct competitor. Currently they're design+testing only — no code output.

## The opportunity

Quant UX validates three things:
1. Open-source UX tools can be businesses (cloud hosting as revenue)
2. Self-hosting is a real enterprise requirement
3. Design+testing in one tool is valuable

Valoric takes the "open-source + self-hosted" model and adds what Quant UX lacks: real code output (not just prototypes), real-time multiplayer, and the IR-based architecture that makes multi-target emit possible. The managed hosting wedge (VPC, SSO, compliance) is the Quant UX "Docker deploy" feature taken to its enterprise conclusion.
