# Feature Specification: WorldForge Core Platform

**Feature Branch**: `001-vault-entry-system`
**Created**: 2026-04-17
**Status**: Draft
**Source**: Derived from `/docs/prd.md` (WorldForge PRD v0.12)

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Story Vault Creation & Management (Priority: P1)

A writer wants a dedicated space for each of their stories so that settings, characters, and lore from different stories never get mixed up. They create a new vault, give it a name and description, optionally add a cover image, and can later find it in their personal dashboard alongside all their other vaults.

**Why this priority**: Without a vault, nothing else in the platform exists. This is the entry point for all creator activity and the prerequisite for every other story.

**Independent Test**: A user can register, create a vault with a name and description, return to their dashboard, and navigate into that vault — all without any entry types or entries existing.

**Acceptance Scenarios**:

1. **Given** a logged-in user on the dashboard, **When** they create a new vault with a name and description, **Then** the vault appears in their vault list and they can click into it.
2. **Given** a vault exists, **When** the user sets it to public, **Then** the vault becomes accessible via a shareable link without login.
3. **Given** a vault exists, **When** the user deletes it after confirming, **Then** the vault and all its contents are permanently removed.
4. **Given** a user has no vaults, **When** they visit the dashboard, **Then** they see a clear prompt to create their first vault, not a blank screen.

---

### User Story 2 — Entry Type System with Hierarchy & Custom Properties (Priority: P2)

A writer organizes their world by category: Characters, Locations, Items, Organizations, Powers. Some categories need sub-categories (e.g., Characters → Police Officers). Each category type has different metadata fields — a Character might have Birthday and Height; a Location might have Climate and Population. The writer defines these categories and their fields before creating entries.

**Why this priority**: Entry types give structure to the entire vault. Without them, all entries are undifferentiated. Custom properties per type are what make this system more useful than a generic notes app.

**Independent Test**: A user can create an entry type called "Character" with a sub-type "Police Officer", define custom fields (Birthday as date, Height as number), and verify the type and fields exist in vault settings — without creating any actual entries.

**Acceptance Scenarios**:

1. **Given** a vault exists, **When** the user creates an entry type with a name and color label, **Then** the type appears in the vault's type navigation.
2. **Given** an entry type exists, **When** the user creates a sub-type with that type as parent, **Then** the sub-type is nested under its parent in the type tree.
3. **Given** an entry type exists, **When** the user adds a custom property field (name + field type: text, number, date, or URL), **Then** that field appears on every entry of that type.
4. **Given** a type has custom properties, **When** a user views an entry of that type, **Then** the property fields are shown with their labels and allow the user to fill in values.
5. **Given** no entry types exist in a vault, **When** the user opens the vault, **Then** they see a prompt to create their first entry type.

---

### User Story 3 — Entry Creation with Profile Image & Rich Text (Priority: P3)

A writer creates a "Character" entry for a key character in their story. They upload a reference illustration as a profile picture, fill in the custom fields (Birthday, Height, Faction), and write a detailed description using formatted text with headings, bold, italic, and lists. They can switch between an editable view and a clean read-only view.

**Why this priority**: Entries are the core content unit of the platform. Profile images and rich text are what differentiate this from a plain spreadsheet.

**Independent Test**: A user can create an entry of a given type, upload a profile image, fill in at least one custom property value, write formatted rich-text content, save, and then view the entry in read-only mode — all properties and content visible.

**Acceptance Scenarios**:

1. **Given** a vault with at least one entry type, **When** the user creates a new entry and assigns it a type and title, **Then** the entry is saved and appears in the vault's entry list.
2. **Given** an entry exists, **When** the user uploads an image as the profile picture, **Then** the image is displayed prominently at the top of the entry in both edit and read-only views.
3. **Given** an entry has custom property fields from its type, **When** the user fills in values and saves, **Then** the saved values persist and are shown in read-only view.
4. **Given** an entry is in edit mode, **When** the user writes content using headings, bold, italic, and lists, **Then** the formatting is preserved when they switch to read-only view.
5. **Given** an entry is in read-only view, **When** the user switches to edit mode, **Then** all fields become editable without losing any previously saved content.
6. **Given** an entry exists, **When** the user deletes it after confirming, **Then** the entry is removed from the vault.

---

### User Story 4 — Entry Linking & Inline Navigation (Priority: P4)

A writer is describing Character A and wants to reference Character B (her mentor) and a Location C (where they first met). She links entries to each other with relationship labels ("Mentor", "Birthplace"), types `[[Character B]]` in the rich-text editor to create an inline navigable link, and sees a "Related Entries" panel at the bottom showing all connected entries. Later she can quickly hop between connected entries without searching.

**Why this priority**: Cross-linking is the feature that makes WorldForge meaningfully different from Notion or a wiki. It directly addresses the "relationship tracking" pain point.

**Independent Test**: A user can manually link two entries with a label, write `[[entry name]]` in the rich text of one entry to create an inline jump, and see both entries listed in each other's "Related Entries" section.

**Acceptance Scenarios**:

1. **Given** two entries exist, **When** the user creates a link between them with an optional label, **Then** both entries show each other in their "Related Entries" list.
2. **Given** an entry is in edit mode, **When** the user types `[[` and selects another entry from the search popup, **Then** an inline link is inserted into the content.
3. **Given** an entry with inline links is in read-only view, **When** the user clicks an inline link, **Then** they are taken to the linked entry's read-only view.
4. **Given** an entry has linked entries, **When** the user views the entry in read-only mode, **Then** a "Related Entries" section at the bottom lists all connected entries with their type and title.
5. **Given** a link exists between two entries, **When** the user removes the link, **Then** neither entry shows the other in their Related Entries list.

---

### User Story 5 — Relationship Graph Visualization (Priority: P5)

A writer wants a bird's-eye view of their entire world's relationship network. They open the Graph view for their vault and see all entries as nodes, colored by their entry type, with lines connecting linked entries. They can zoom, pan, and click any node to jump to that entry.

**Why this priority**: The graph is the signature visual differentiator — the output that makes the investment of linking entries feel worthwhile.

**Independent Test**: With at least 5 entries and 4 links in a vault, a user can open the Graph view, see all entries as nodes with type-colored circles, see lines between linked entries, and click a node to navigate to that entry.

**Acceptance Scenarios**:

1. **Given** a vault has entries and links, **When** the user opens the Graph view, **Then** all entries appear as labeled nodes and all links appear as edges between them.
2. **Given** entry types have color labels, **When** the graph is displayed, **Then** each node is colored according to its entry type's color.
3. **Given** the graph is displayed, **When** the user zooms or pans, **Then** the graph responds fluidly without reloading.
4. **Given** the graph is displayed, **When** the user clicks a node, **Then** they are taken to that entry's read-only view.
5. **Given** a vault has no links between entries, **When** the user opens the Graph view, **Then** entries appear as isolated nodes with a message suggesting they add links.

---

### User Story 6 — Public Vault Sharing (Priority: P6)

A writer wants to share their world's wiki with readers or players. They set their vault to public, copy the link, and share it. Visitors who open the link can browse all entries and the graph without logging in, but cannot edit anything.

**Why this priority**: Sharing creates the growth loop — readers become new users. This also serves the TTRPG DM use case directly.

**Independent Test**: A vault owner sets the vault to public, copies the URL, opens it in an incognito browser (not logged in), and can browse entries and the graph — with no edit controls visible anywhere.

**Acceptance Scenarios**:

1. **Given** a vault is set to public, **When** a visitor opens its URL without logging in, **Then** they can view all entries in read-only mode.
2. **Given** a visitor is viewing a public vault, **When** they browse any entry, **Then** no edit controls, delete buttons, or settings are visible.
3. **Given** a vault is set to private, **When** an unauthenticated user tries to access its URL, **Then** they are redirected to a login page or shown an access-denied message.
4. **Given** a public vault is displayed, **When** the visitor uses the entry type filter or keyword search, **Then** results are filtered correctly without requiring login.

---

### Edge Cases

- What happens when a user tries to create a circular link (Entry A → Entry B → Entry A)? The system should allow it — circular relationships are valid in storytelling.
- What happens if a user deletes an entry that is referenced by inline `[[links]]` in other entries? The inline link should degrade gracefully (show as unlinked text or a broken-link indicator, not a hard error).
- What happens when a vault has 0 entries and the user opens the Graph view? Show an empty state message, not a blank canvas.
- What happens if an image upload fails? Show a clear error with a retry option; do not silently discard the upload.
- What happens if two entry types have the same name? The system should warn the user but not block creation (names are not unique identifiers).

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST allow authenticated users to create, view, update, and delete story vaults, each with a name, optional description, and optional cover image.
- **FR-002**: The system MUST allow users to set any vault as public or private; private vaults MUST be inaccessible to anyone other than the owner.
- **FR-003**: Users MUST be able to create entry types within a vault, each with a name, optional color label, and optional parent type for hierarchy.
- **FR-004**: Users MUST be able to define custom property fields on entry types, specifying a field name and field type (text, number, date, or URL).
- **FR-005**: Users MUST be able to create, view, update, and delete entries within a vault, assigning each entry a type and title.
- **FR-006**: Each entry MUST support uploading a single profile image, displayed prominently at the top of the entry view.
- **FR-007**: Each entry MUST support rich-text content with at minimum: multiple heading levels, bold, italic, bulleted lists, numbered lists, and horizontal dividers.
- **FR-008**: Each entry MUST display a form for its type's custom property fields, and the system MUST persist filled-in values per entry.
- **FR-009**: Every entry page MUST offer an Editor mode (all fields editable) and a Reader mode (read-only display), switchable by the owner without navigating away.
- **FR-010**: Users MUST be able to create a directional or bidirectional link between any two entries in the same vault, with an optional text label describing the relationship.
- **FR-011**: The rich-text editor MUST support `[[entry name]]` syntax to insert inline navigable links to other entries in the same vault.
- **FR-012**: Every entry in Reader mode MUST display a "Related Entries" section listing all entries linked to it (in either direction).
- **FR-013**: Each vault MUST have a Graph view that renders all entries as nodes and all links as edges, with nodes colored by entry type.
- **FR-014**: The Graph view MUST support zoom and pan, and clicking a node MUST navigate to that entry.
- **FR-015**: Unauthenticated users MUST be able to browse all entries and the graph of a public vault in read-only mode via a shareable URL.
- **FR-016**: The vault entry list MUST support filtering by entry type and keyword search by entry title.
- **FR-017**: All delete actions (vault, entry) MUST require a confirmation step before permanently removing data.

### Key Entities

- **User**: An authenticated account. Owns one or more vaults.
- **Vault**: A story workspace. Belongs to one user. Contains entry types and entries. Has a public/private visibility setting.
- **EntryType**: A category of entry within a vault (e.g., "Character", "Location"). Can have a parent EntryType for hierarchy. Has a color label. Defines a set of property fields.
- **PropertyField**: A custom metadata field definition attached to an EntryType (name + type: text / number / date / URL).
- **Entry**: A single wiki-like article within a vault. Belongs to one EntryType. Has a title, optional profile image, rich-text content body, and a set of property values corresponding to its type's fields.
- **PropertyValue**: A filled-in value for a specific PropertyField on a specific Entry.
- **EntryLink**: A connection between two entries in the same vault. Has an optional relationship label. Treated as accessible from both sides (bidirectional for display purposes).

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A new user can register, create a vault, define an entry type with at least one custom property, create an entry with a profile image, fill in the custom property, write formatted content, and view it in read-only mode — all within 10 minutes of first login.
- **SC-002**: After creating their first vault, at least 60% of users go on to create 3 or more entries in the same session.
- **SC-003**: Users return to the platform within 7 days of first use at a rate of at least 40%.
- **SC-004**: The average vault among active users contains 15 or more entries, indicating genuine ongoing use rather than trial abandonment.
- **SC-005**: A visitor can open a shared public vault link and begin browsing entries within 3 seconds, without logging in.
- **SC-006**: A vault with up to 100 entries and their links renders a fully interactive graph within 3 seconds of opening the Graph view.
- **SC-007**: Any individual entry page loads and displays its full content (image, properties, rich text, related entries) within 2 seconds.

---

## Assumptions

- Users have a stable internet connection; offline mode is out of scope for v1.
- Mobile-responsive layout is desirable but a fully native mobile experience is out of scope for v1.
- The platform supports content in any language; the UI itself will be available in Chinese at launch.
- A single profile image per entry is sufficient for v1; galleries or multiple images are a future consideration.
- Entry type property fields are defined per type; vault-level global properties shared across all types are out of scope for v1.
- Real-time collaborative editing between multiple users on the same vault is out of scope for v1; single-owner editing only.
- The `[[entry name]]` inline link syntax in rich text triggers a search-and-select popup; auto-detection and suggestion of links from free text is a P1 future enhancement, not part of this spec.
- Vault deletion is permanent with no recycle bin for v1.
- Entry version history is out of scope for v1.
- The relationship graph does not need to distinguish between "link direction" visually in v1 — all links appear as simple edges regardless of which entry initiated the link.
