# Cosmos — Visual Inspiration Engine

**URL:** https://www.cosmos.so
**Class:** "Save and organize anything you love." Visual bookmarking +
AI-powered collection + mood-boarding. Mobile + web.

## What it is

A visual inspiration board. You save images, products, screenshots, colors,
links; Cosmos auto-tags, groups by vibe, and surfaces "more like this." It's
Eagle meets Pinterest meets a mood board, with a heavier AI-rec layer and a
consumer/solo-creator feel (less enterprise than Eagle).

## Inferred data model

```
Collection (board / "Space")
  └─ Item
       ├─ type: image | product | link | color | text
       ├─ sourceUrl
       ├─ preview (image + extracted palette + dominant mood)
       ├─ autoTags[] (vision-model labels — "minimal", "warm", "product-shot")
       ├─ embedding[] (vector for similarity)
       └─ notes / annotations

User
  └─ Spaces[]
       └─ SavedItems[] (cross-space references)
```

The differentiator vs Eagle: **autoTagging via vision embeddings** and
**similarity clustering** ("more like this board"). Less manual taxonomy, more
model-driven.

## UX paradigm

1. **Save from anywhere** — share extension, mobile share-sheet, paste URL.
2. **Instant visual grid** — masonry layout, no chrome.
3. **AI "explore"** — "more like this" surfaces semantically similar items.
4. **Mood-board composition** — drag items into a board, arrange freely.
5. **Shareable collections** — a board has a public link (light collab).

## OSS primitives it's assembled from

| Concern | Primitive |
|---------|-----------|
| Visual embedding | CLIP / image embedding model (ONNX runtime) |
| Similarity | vector store (sqlite-vec / hnswlib) |
| Save pipeline | URL → screenshot+metadata (readability + sharp) |
| Masonry grid | just CSS grid with measured aspect ratios |

## Relevance to valoric

Cosmos is the **inspiration-input** side. valoric's PromptPanel generates from
a graph; Cosmos is where a designer *feeds* the graph with reference material.
The shared primitive is the **embedding+vector-store** for "find me more like
this" — useful when we build "find me a template like this" or "find me a
generated page that matches this mood." The mood-board arrangement is a
read-only canvas (tldraw's model, frozen).
