# Pattern: Asset Graph

The asset graph is the **B2B data core**. It's where Eagle's library, Cosmos's
embeddings, are.na's many-to-many blocks, and SVGRepo's platform all converge.
This is the schema the managed-hosting product is built around.

## The unified model

```
Organization (the tenant — one managed-hosting customer)
  ├─ Project[]
  │    ├─ Graph (the valoric node graph — an IR document)
  │    │    └─ Node[] (typed, see ir-and-codegen.md)
  │    └─ Output[] (emitted assets: pages, components, SVGs, PNGs)
  │         ├─ derivedFrom: Graph.id + version
  │         ├─ status: draft | review | approved | shipped   ← Goodreads shelf
  │         └─ feedback[] (reviews/approvals — Letterboxd review)
  ├─ Library[] (cross-project asset collections)
  │    └─ Entry { assetId, tags[], embedding[], addedBy, addedAt }
  │         └─ memberOf: Channel[]   ← are.na many-to-many
  ├─ Member[] (seats: owner | admin | editor | viewer)
  └─ Domain / hosting config (the managed-hosting surface)
```

## The load-bearing ideas

1. **Outputs are derived, not authored.** Every asset points back to the graph +
   version that produced it. Regenerate the graph → regenerate the asset. This
   is valoric's IR made durable.
2. **Many-to-many membership** (are.na). An asset lives in many libraries, not
   one folder. The edge table is the product.
3. **Status workflow** (Goodreads shelf). Draft → review → approved → shipped,
   per project. The B2B approval chain.
4. **Embedding + similarity** (Cosmos). `find assets like this` via a vector
   column over the output's visual/textual embedding.
5. **Provenance.** Every output knows its graph version, its emitter, its
   approval. Auditability = enterprise sales requirement.

## Storage shape (for managed hosting)

```
PostgreSQL
  ├─ orgs, projects, members, seats          (relational, multi-tenant)
  ├─ graphs (JSONB IR), outputs (JSONB + refs)
  ├─ asset_files → object storage (S3-compatible)
  └─ vectors (pgvector) over output embeddings
```

Multi-tenant by `org_id` on every row, or schema-per-org for the biggest
customers (the "managed hosting / VPC" tier). See `b2b-saas.md`.
