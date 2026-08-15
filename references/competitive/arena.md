# are.na — Networked Asset Blocks

**URL:** https://www.are.na
**Class:** "Internet research, saved slowly." Channels of connected blocks
(text, image, link, file, attachment). Networked, public-by-default, anti-feed.

## What it is

A connective-tissue tool for research and taste. You build **channels**
(collections) out of **blocks** (any media type), and blocks can live in many
channels at once. The graph is the product — connections between blocks and
channels are first-class. It's anti-algorithm: no feed, no ads, slow
accumulation. Community/membership funded.

## Inferred data model

```
User / Group
  └─ Channel (a titled, ordered collection; public/private/closed)
       └─ Connection (ordering + membership edge)
            └─ Block
                 ├─ type: text | image | link | attachment | embed
                 ├─ content (text body / file ref / url)
                 ├─ title, description
                 └─ sourceUrl (provenance)

Block ──(many-to-many)── Channel        ← the core insight
User  ──(follows)────── User/Channel   ← social graph
```

The **many-to-many block↔channel** is the load-bearing abstraction. A block
isn't *in* one folder (like Eagle); it's referenced by any number of channels.
That's a **graph**, not a tree.

## UX paradigm

1. **Channel = vertical stack of blocks.** Scroll, not grid.
2. **Connect from anywhere** — browser extension "add to are.na" drops a block.
3. **Block reuse across channels** — one image, many contexts.
4. **Slow/no algorithmic surfacing** — you find things by following people and
   traversing connections, not a feed.
5. **Collaborative channels** — group-owned, multi-contributor.

## OSS primitives it's assembled from

| Concern | Primitive |
|---------|-----------|
| Graph data model | a plain edge table (block_id, channel_id, position) |
| Media ingest | URL → oEmbed + screenshot + readability |
| Feed/activity | just a time-sorted connection log |

## Relevance to valoric

are.na's block↔channel graph is the **richer version** of valoric's node graph.
Where valoric connects *generation nodes*, are.na connects *research blocks*.
The lesson for B2B: **generated outputs (templates, components) should be
blocks that live in many team channels**, not files in one folder. The
many-to-many edge table is the asset-graph schema we want. See
`patterns/asset-graph.md`. Also the closest model to how valoric's IR nodes
compose — a block is essentially a serialized IR node.
