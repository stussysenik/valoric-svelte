# Specification: Audit Log Surface

## ADDED Requirements

### Requirement: Audit log page renders org-level trail
There SHALL be a page that renders `assetGraph.auditForOrg(orgId)` — the org-level enterprise audit trail distinct from node-level activity.

#### Scenario: Audit entries render
- **GIVEN** an org with audit entries (member invited, role changed, output status changed)
- **WHEN** the audit log page renders
- **THEN** each entry shows timestamp, actor, action, and target

#### Scenario: Filter by action
- **GIVEN** an org with mixed audit actions
- **WHEN** the user filters to `output.status_changed`
- **THEN** only matching entries are shown

#### Scenario: Export to JSON
- **GIVEN** the audit log page with entries
- **WHEN** the user clicks "Export"
- **THEN** a JSON file of the filtered audit entries is downloaded

### Requirement: Tier gating
The audit log SHALL be gated to the Business tier and above.

#### Scenario: Free org sees upgrade prompt
- **GIVEN** an org on the `free` plan
- **WHEN** navigating to the audit log
- **THEN** an upgrade prompt is shown instead of the trail

#### Scenario: Business org sees the trail
- **GIVEN** an org on the `business` plan
- **WHEN** navigating to the audit log
- **THEN** the full audit trail renders

### Requirement: Routing
The audit log SHALL be reachable from the sidebar for Business-tier orgs.

#### Scenario: Sidebar entry visible
- **GIVEN** an org on the `business` plan
- **WHEN** the sidebar renders
- **THEN** an "Audit" entry is present

#### Scenario: Sidebar entry hidden for free
- **GIVEN** an org on the `free` plan
- **WHEN** the sidebar renders
- **THEN** no "Audit" entry is present
