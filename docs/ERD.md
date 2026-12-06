# Entity–Relationship Diagram (actual schema)

Source of truth: [`db/schema.sql`](../db/schema.sql). Correction submissions
reference a listing by slug (soft link, intentionally no FK — submissions can
outlive a renamed/deleted listing and are reviewed by admins).

```mermaid
erDiagram
    LISTINGS {
        text slug PK
        text kind "venue | event"
        text name
        text category
        text locality
        text address
        text description
        text date_label
        date event_date
        text venue_name
        jsonb features "accessibility statuses per feature"
        date verified_at
        text source_note
        text photo_url
        int sort_order
    }
    CORRECTIONS {
        serial id PK
        text listing_slug
        text category
        text message
        text name
        text contact
        text status "new | reviewed"
        timestamptz created_at
    }
    LISTINGS ||--o{ CORRECTIONS : "slug (soft)"
```

Feature statuses inside `features` (JSONB):

| Key | Meaning |
|---|---|
| `stepFreeEntry` | Entered without steps |
| `ramp` | Sloped access at level changes |
| `lift` | Step-free movement between floors |
| `inclusiveSeating` | Seating usable by wheelchair users + companions |
| `accessibleParking` | Parking close to entry, room to transfer |

Each value is `available`, `not-available`, or `not-recorded`.
