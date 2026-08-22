## ADDED Requirements

### Requirement: Two-minute Svelte creation loop

The product SHALL let a new visitor enter a prompt, reach an editable preview, and access emitted
Svelte/HTML without organization setup.

#### Scenario: New creator tries Valoric

- **WHEN** a visitor opens the primary public CTA
- **THEN** they can generate a landing-page draft and inspect its visual and code representations
- **AND** the output is derived from the same validated IR document.

### Requirement: Honest monetization boundary

The product SHALL only expose a payment call to action when its destination and buyer entitlement are
stated truthfully and operationally verifiable.

#### Scenario: Creator chooses the paid path

- **WHEN** a creator selects the paid call to action
- **THEN** the product explains the durable benefit before collecting payment information
- **AND** does not report a successful purchase unless the payment provider has confirmed it.
