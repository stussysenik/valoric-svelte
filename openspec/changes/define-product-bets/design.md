# Design: Define Product Bets

## The problem restated

The bets are the decision frame but they've accumulated scope creep: Bet 3 carries a full pricing ladder,
Bet 4 carries a full customer philosophy, and the change closes with a "what we're NOT betting on" list.
That's three different kinds of decisions (framing, pricing, prioritization) jammed into one document, and
each of those decisions is *also* defined somewhere else — so when they disagree, nobody knows which wins.

## The core decision — bets are framing only

This change strips the bets back to their job: **a four-part frame every feature is checked against.**
Everything that isn't framing is delegated to the doc that owns it:

| Decision | Owned by |
|----------|----------|
| The four bets (framing) | **this change** |
| Pricing ladder + tiers | `define-business-model` |
| Customer definition + GTM philosophy | `define-business-model` |
| What we build now vs later | `define-build-focus` |
| What the kernel *is* | `define-microkernel` |

This is the consolidation the spec asked for: each decision has one home, and the others point.

## Why these four bets (and not others)

Each bet covers a distinct failure mode:

- **IR as moat** → guards against "just build a viewer." If the IR isn't load-bearing, we're a Figma clone.
- **Local-first** → guards against "assume connectivity." If offline isn't the default, enterprise won't buy.
- **B2B managed hosting** → guards against "free tool with no wedge." If there's no paid tier, there's no business.
- **Niche focus** → guards against "everyone is the customer." If you can't say who it's for, you can't sell it.

The four are independent (you could fail any one while passing the others) and together they cover product,
architecture, business, and market. That's why these four.

## Falsifiers — making bets disprovable

A bet without a falsifier is a slogan. Each bet here carries a concrete test:

- IR moat → add an emit target without touching the kernel.
- Local-first → two offline editors converge on reconnect.
- B2B hosting → a team actually pays for it.
- Niche → one-sentence customer description.

If a bet's falsifier fails, the bet is wrong and the strategy changes. That's the point: these are designed
to be disproved, not to be ornaments.

## The delegation pattern (how "one truth" holds)

Every bet that touches a delegated domain uses a forward reference, never a copy:

- Bet 3 says "the price ladder is owned by `define-business-model`" — it does not list prices.
- Bet 4 says "the customer definition is owned by `define-business-model`" — it does not restate the philosophy.

So if a price changes, there is exactly one place to edit, and Bet 3 stays correct by reference. This pattern
is repeated across all eight changes: **no decision is stated twice; the second occurrence is a pointer.**

## Risks / trade-offs

- **Risk:** four bets feel abstract and don't help prioritize *among* them. *Mitigation:* prioritization is
  explicitly out of scope for the bets — that's the job of `define-build-focus`, which sequences the work.
- **Risk:** a feature claims to serve a bet loosely. *Mitigation:* the falsifiers are concrete; "serves a bet"
  means you can point to the specific falsifier the feature strengthens.
- **Risk:** the bets drift from the business reality. *Mitigation:* `define-business-model` owns the
  customer/pricing truth; the bets reference it, so a market change updates in one place and the bets track.
