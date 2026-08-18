# Specification: B2B Asset Graph Invariants

## ADDED Requirements

### Requirement: Minimum Owner Invariant
An organization SHALL always have at least one owner.

#### Scenario: Cannot remove last owner
- **GIVEN** an org with one owner and one viewer
- **WHEN** `removeMember(ownerId)` is called
- **THEN** the operation is refused — at least one owner must remain

#### Scenario: Cannot demote last owner
- **GIVEN** an org with one owner
- **WHEN** `changeRole(ownerId, 'admin')` is called
- **THEN** the operation is refused — would leave org ownerless

#### Scenario: Can remove non-owner
- **GIVEN** an org with one owner and one editor
- **WHEN** `removeMember(editorId)` is called
- **THEN** the editor is removed successfully

---

### Requirement: Plan State Machine
Plan changes SHALL follow defined upgrade/downgrade rules.

#### Scenario: Valid upgrade
- **GIVEN** an org on `free` plan
- **WHEN** `upgradePlan(orgId, 'pro')` is called
- **THEN** the plan changes to `pro`

#### Scenario: Invalid upgrade refused
- **GIVEN** an org on `free` plan
- **WHEN** `upgradePlan(orgId, 'managed')` is called
- **THEN** the operation is refused — managed requires sales contact

#### Scenario: Downgrade allowed
- **GIVEN** an org on `business` plan
- **WHEN** `upgradePlan(orgId, 'pro')` is called
- **THEN** the plan changes to `pro` (downgrade with data-loss warning)

---

### Requirement: Feedback Deduplication
A member SHALL leave at most one feedback per output.

#### Scenario: First feedback accepted
- **GIVEN** an output with no feedback from member M
- **WHEN** `addFeedback(outputId, M, "Looks good")` is called
- **THEN** the feedback is added

#### Scenario: Duplicate feedback refused
- **GIVEN** an output with existing feedback from member M
- **WHEN** `addFeedback(outputId, M, "Actually...")` is called
- **THEN** the operation is refused — member already left feedback

---

### Requirement: Seat Invariant
Purchased seats SHALL always be >= actual member count.

#### Scenario: Cannot set seats below member count
- **GIVEN** an org with 5 members
- **WHEN** `setSeats(3)` is called
- **THEN** the operation is refused — cannot have fewer seats than members

#### Scenario: Seats derived from members
- **GIVEN** an org with 3 members and `purchasedSeats: 5`
- **WHEN** a new member is invited
- **THEN** `purchasedSeats` remains 5 (still >= 4 members)

---

## MODIFIED Requirements

### Requirement: Single Organization Type
There SHALL be exactly one `Organization` type in the codebase.

#### Scenario: No org-store imports
- **GIVEN** any file in `src/`
- **WHEN** searching for `from '...org-store...'`
- **THEN** zero results — all consumers use `asset-graph.ts`

#### Scenario: Org has all fields
- **GIVEN** the canonical `Organization` type
- **WHEN** accessing org properties
- **THEN** `name`, `plan`, `seats`, `members`, `libraries`, `domain` all exist on one type
