# Specification: Stripe Billing

## ADDED Requirements

### Requirement: Seat upgrade via Stripe Checkout
An org SHALL upgrade its plan through a Stripe Checkout Session, not a local mutation.

#### Scenario: Upgrade redirects to Checkout
- **GIVEN** an org on the `free` plan
- **WHEN** the user clicks "Upgrade" to Pro on `BillingPage`
- **THEN** the browser redirects to a Stripe Checkout Session seeded with the Pro price and current seat count

#### Scenario: No client-side server secret
- **GIVEN** any built client bundle
- **WHEN** searching for a Stripe secret key (`sk_test_` or `sk_live_`)
- **THEN** zero matches — only the publishable key appears client-side

### Requirement: Entitlement sync via webhook
Plan changes SHALL be confirmed by a Stripe webhook, not by the redirect alone.

#### Scenario: Checkout completion upgrades org
- **GIVEN** a completed `checkout.session.completed` event from Stripe
- **WHEN** the webhook handler runs
- **THEN** the org's `plan` is updated to the purchased plan via `assetGraph.updateOrg`

#### Scenario: Subscription update reflects in billing
- **GIVEN** a `customer.subscription.updated` event (seat count or plan change)
- **WHEN** the webhook handler runs
- **THEN** the org's `plan` and seat count reflect the subscription state

### Requirement: Real invoices
`BillingPage` SHALL display invoices from Stripe, not hardcoded stubs.

#### Scenario: Invoices come from Stripe
- **GIVEN** an org with a Stripe customer record
- **WHEN** `BillingPage` renders the invoice table
- **THEN** the rows reflect actual Stripe invoice data (date, amount, status)

### Requirement: Customer portal access
An org admin SHALL manage their subscription via the Stripe customer portal.

#### Scenario: Portal link opens
- **GIVEN** an org on a paid plan
- **WHEN** the user clicks "Manage subscription"
- **THEN** a Stripe Billing portal session is created and the user is redirected to it
