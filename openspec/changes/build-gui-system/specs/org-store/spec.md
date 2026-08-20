# Specification: Single Org Store

## MODIFIED Requirements

### Requirement: One canonical Organization type
There SHALL be exactly one `Organization` type, in `src/lib/core/asset-graph.ts`.

#### Scenario: No org-store imports remain
- **GIVEN** any file in `src/`
- **WHEN** searching for `from '...org-store...'`
- **THEN** zero results — all consumers use `asset-graph.ts`

#### Scenario: Org has all fields
- **GIVEN** the canonical `Organization` type
- **WHEN** accessing org properties
- **THEN** `name`, `plan`, `seats`, `members`, `libraries`, `domain` exist on one type

### Requirement: One tenant store key
The org SHALL persist under a single localStorage key.

#### Scenario: Only one org key in storage
- **GIVEN** a fresh app state
- **WHEN** inspecting localStorage keys written by the app
- **THEN** org data lives under `valoric-asset-graph`; no `valoric-org-store` key exists

### Requirement: Settings and billing read the canonical org
`SettingsPage` and `BillingPage` SHALL read/write the org through `assetGraph` (`currentOrg`, `updateOrg`), not a separate store.

#### Scenario: Settings save updates canonical org
- **GIVEN** the settings page
- **WHEN** the user changes the org name and clicks Save
- **THEN** `assetGraph.updateOrg` is called and `currentOrg` reflects the change

#### Scenario: Billing reads seats from canonical org
- **GIVEN** an org with 4 members
- **WHEN** `BillingPage` renders the seat calculator
- **THEN** it reads the member count from `currentOrg`, not a parallel store
