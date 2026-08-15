# Catalog + Social Platforms — Letterboxd & Goodreads

**Letterboxd:** https://letterboxd.com — film diary, lists, reviews, social.
**Goodreads:** https://www.goodreads.com — book catalog, shelves, reviews, recs.

These are less directly adjacent to valoric than the asset tools, but they own
two patterns we need for B2B: **(1) a user-generated catalog with a review/rating
layer** and **(2) list/collection as a first-class social object.** Recon them
together because their data models are nearly identical.

## Shared inferred data model

```
Item (Film | Book | … — the catalog entity, mostly from an upstream source)
  ├─ title, creator (director/author), year, cover, synopsis, genres[]
  └─ catalogMeta (canonical, lightly user-editable)

User
  ├─ Review (itemId, rating, text, date, likes)
  ├─ List (title, description, ordered itemIds[])   ← first-class, shareable
  ├─ Shelf/Status (itemId, status: want|have|…)      ← Letterboxd: watched/log
  └─ Follows (userId)

Social feed = time-sorted activity(review|list|follow) from followed users
```

## Where they differ (and why it matters)

- **Letterboxd** is *lean and social-first*: the log/review/list is the whole
  product, beautiful and fast. The list is a **shareable object** (a "best of
  90s noir" list has its own URL and feed).
- **Goodreads** is *catalog-deep and Amazon-owned*: richer metadata, reading
  challenges, recommendations, but slower and ad-laden. The shelf system is
  more powerful (custom shelves, exclusive-shelf constraint).

## Relevance to valoric

For B2B managed hosting, the catalog pattern maps onto the **team asset library**:

| Film/Book concept | B2B asset-library equivalent |
|-------------------|------------------------------|
| Item (film/book) | Generated asset (template, component, page) |
| Review (rating+text) | Team feedback/approval on an asset |
| List | A curated collection / "design system page" |
| Shelf/Status | Asset status (draft → review → approved → shipped) |
| Follow | Subscribe to a project/team's asset updates |

So Letterboxd's **list-as-shareable-object** is the model for "a team's approved
component library, shared with a public/partner link." Goodreads' **shelf/status
workflow** is the model for asset lifecycle in a hosted B2B product. Neither is
the core of valoric, but both inform the `patterns/asset-graph.md` and
`patterns/b2b-saas.md` docs.
