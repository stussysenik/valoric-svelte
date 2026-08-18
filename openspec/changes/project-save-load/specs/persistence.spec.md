# Specification: Project Persistence

## ADDED Requirements

### Requirement: Save Project
The system SHALL persist the current IR document as a named project.

#### Scenario: First save
- **WHEN** the user clicks Save in the editor for the first time
- **THEN** they are prompted for a project name
- **AND** upon confirming, the project is saved to localStorage
- **AND** a success toast confirms the save

#### Scenario: Re-save existing project
- **WHEN** the user clicks Save on a project that already has a name
- **THEN** the project is updated in place (same id, new `savedAt`)
- **AND** no name prompt is shown

---

### Requirement: List Saved Projects
The system SHALL display all saved projects on the Dashboard.

#### Scenario: Projects appear after save
- **WHEN** the user saves a project and navigates to the Dashboard
- **THEN** the project appears in the list with its name and last-modified timestamp
- **AND** the list is sorted by most-recently-saved first

#### Scenario: Empty state
- **WHEN** no projects have been saved
- **THEN** the Dashboard shows an empty-state message with a link to the Editor

---

### Requirement: Load Project
The system SHALL load a saved project into the editor.

#### Scenario: Open from dashboard
- **WHEN** the user taps a project card's "Open" button on the Dashboard
- **THEN** the project's IR document replaces the current in-memory document
- **AND** the user is navigated to the Editor
- **AND** the canvas renders the loaded document

---

### Requirement: Delete Project
The system SHALL allow the user to delete a saved project.

#### Scenario: Delete from dashboard
- **WHEN** the user clicks the delete action on a project card
- **THEN** the project is removed from localStorage and the list
- **AND** if that project was open in the editor, the editor is unaffected (in-memory copy remains)
