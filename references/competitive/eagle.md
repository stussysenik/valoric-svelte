# Eagle — Asset Manager

**URL:** https://en.eagle.cool
**Class:** Local-first digital-asset manager for designers (images, fonts, 3D,
audio, video, design files). Desktop app, library-oriented.

## What it is

A personal/creative asset library. You dump in images, mockups, palettes, fonts,
videos, Sketch/Figma files; Eagle tags, folders, filters, and retrieves them.
The core loop is **collect → organize → retrieve → reuse**. No canvas, no
collaboration — pure asset graph + fast local search.

## Inferred data model

```
Library (one file/folder tree, local SQLite-ish store)
  └─ Folder (nested, tags, smart-folders by rule)
       └─ Asset
            ├─ type: image | video | audio | font | 3d | design-file | color
            ├─ sourceUrl / localPath
            ├─ thumbnail (generated)
            ├─ tags[]
            ├─ notes (free text)
            ├─ colorPalette[] (extracted dominant colors)
            ├─ metadata (dimensions, duration, font-info…)
            └─ ratings / favorites / annotations
```

Smart folders = saved queries (e.g. `type:image AND tag:mockup AND color≈#3A5FCD`).
The "intelligence" is mostly **extraction** (palettes, dimensions, OCR-ish
tags) plus **similarity search** (color/shape).

## UX paradigm

1. **Sidebar folder tree + tag cloud.** Classic dual-nav.
2. **Grid/list preview with hover-quicklook.** Local-first = instant.
3. **Color + shape + tag filters** as first-class UI, not an afterthought.
4. **Drag-out** to other apps (the asset leaves Eagle into Figma/PS).
5. **Browser extension** to collect from the web into the library.

## OSS primitives it's assembled from

| Concern | Primitive |
|---------|-----------|
| Local file watching + thumbnail gen | chokidar + sharp/resvg |
| Tag/color search | SQLite FTS + a color-distance index |
| Similarity | perceptual hash (phash) or embedding vector |
| Browser collector | a small web-ext screenshot+fetch |

## Relevance to valoric

valoric's Canvas produces *generated* assets (components, templates). Eagle is
the **consumption/organization** side. The B2B motion: ship valoric projects
into a team asset library (the "Eagle for generated product assets"). The data
model above is the `Asset[]` half of our B2B schema — the half we don't have
yet. See `patterns/asset-graph.md`.
