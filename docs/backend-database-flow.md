# Backend Database Flow

This document explains the current backend database design and how data flows between user accounts, profiles, catalog services, and stylist offerings.

## 1) High-level purpose

- Keep account identity separate from role-specific profile data.
- Standardize service naming through a shared catalog (`ServiceCatalog`) so search/matching is consistent.
- Allow per-stylist pricing and duration overrides for the same standardized service.

## 2) Main flow

1. A row is created in `Users` for each account.
2. The account gets one profile based on role:
   - `ClientProfiles` (1:1 with `Users`), or
   - `StylistProfiles` (1:1 with `Users`).
3. Admin-managed standardized services live in `ServiceCatalog`.
4. Stylists attach catalog services through `StylistServices`:
   - FK to `StylistProfiles` (owner)
   - FK to `ServiceCatalog` (canonical service)
   - per-stylist `Price`, `DurationMinutes`, `Notes`
5. Optional add-ons are stored in `ServiceAddons` and link to:
   - `StylistProfiles`
   - `StylistServices`
   - `ServiceCatalog`
6. Portfolio and reviews attach to `StylistProfiles`:
   - `StylistPortfolios` (work images)
   - `StylistReviews` (rating/comment + reviewer client profile)
7. Client preference/favorite tables:
   - `ClientPreferredServices`
   - `ClientFavoriteStylists`

## 3) ER overview

```mermaid
erDiagram
    Users ||--o| ClientProfiles : has
    Users ||--o| StylistProfiles : has

    ClientProfiles ||--o{ ClientPreferredServices : has
    ClientProfiles ||--o{ ClientFavoriteStylists : saves
    Users ||--o{ ClientFavoriteStylists : is_favorited_as_stylist

    StylistProfiles ||--o{ StylistServices : offers
    ServiceCatalog ||--o{ StylistServices : canonical_service

    StylistProfiles ||--o{ ServiceAddons : owns
    StylistServices ||--o{ ServiceAddons : extends
    ServiceCatalog ||--o{ ServiceAddons : canonical_addon

    StylistProfiles ||--o{ StylistPortfolios : shows

    StylistProfiles ||--o{ StylistReviews : receives
    ClientProfiles ||--o{ StylistReviews : writes
```

## 4) Standardization model

`ServiceCatalog` is the source of truth for service naming and classification.

- `ServiceCatalog.Name` is unique.
- `TagKind` enum classifies entries as:
  - `Specialty`
  - `Amenity`
  - `Care`

Because stylists reference catalog IDs (not custom text names), clients can reliably search for the same service across different stylists.

## 5) Key constraints and indexes

- `Users.Email` unique.
- `ClientProfiles.UserId` unique (one client profile per user).
- `StylistProfiles.UserId` unique (one stylist profile per user).
- `ServiceCatalog.Name` unique.
- `StylistServices (StylistProfileId, ServiceCatalogId)` unique (no duplicate same-service row per stylist).

## 6) Schema reference (review-oriented)

| Table                     | Purpose                                         | PK   | FKs                                                                                                                | Delete behavior (intent)                                                              | Uniques / Important indexes                            |
|---------------------------|-------------------------------------------------|------|--------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------|--------------------------------------------------------|
| `Users`                   | Account identity/auth root                      | `Id` | —                                                                                                                  | Parent/root entity                                                                    | `Email` unique                                         |
| `ClientProfiles`          | Client role profile                             | `Id` | `UserId -> Users`                                                                                                  | Profile removed when owner account is removed                                         | `UserId` unique                                        |
| `StylistProfiles`         | Stylist role profile                            | `Id` | `UserId -> Users`                                                                                                  | Profile removed when owner account is removed                                         | `UserId` unique                                        |
| `ServiceCatalog`          | Canonical service dictionary                    | `Id` | —                                                                                                                  | Referenced rows are protected (restrict)                                              | `Name` unique                                          |
| `StylistServices`         | Stylist offer mapped to canonical service       | `Id` | `StylistProfileId -> StylistProfiles`, `ServiceCatalogId -> ServiceCatalog`                                        | Owned by stylist profile (cascade); catalog references protected (restrict)           | Unique (`StylistProfileId`, `ServiceCatalogId`)        |
| `ServiceAddons`           | Optional stylist add-ons tied to a base service | `Id` | `StylistProfileId -> StylistProfiles`, `StylistServiceId -> StylistServices`, `ServiceCatalogId -> ServiceCatalog` | Owned path cascades; catalog references protected (restrict)                          | Indexes on FK columns (via EF defaults)                |
| `StylistPortfolios`       | Stylist work samples/images                     | `Id` | `StylistProfileId -> StylistProfiles`                                                                              | Cascade from stylist profile                                                          | Index on `StylistProfileId`                            |
| `StylistReviews`          | Client-written reviews for stylists             | `Id` | `StylistProfileId -> StylistProfiles`, `ClientProfileId -> ClientProfiles`                                         | Cascade on strict ownership; non-owner links configured to avoid broad cascades       | Indexes on FK columns                                  |
| `ClientPreferredServices` | Client preferences by canonical service         | `Id` | `ClientProfileId -> ClientProfiles`, `ServiceCatalogId -> ServiceCatalog`                                          | Client-owned rows cascade; catalog references protected (restrict)                    | Indexes on FK columns (consider unique pair if needed) |
| `ClientFavoriteStylists`  | Client saved/favorited stylists                 | `Id` | `ClientProfileId -> ClientProfiles`, `StylistUserId -> Users`                                                      | Client-owned rows cascade; favorited user reference constrained to preserve integrity | Indexes on FK columns (consider unique pair if needed) |

> Note: Exact FK actions are defined in EF configurations and generated migration; this table documents the intended behavior for architecture review.

## 7) Delete behavior (important)

- Profile-owned records use cascade where ownership is strict (for example, stylist profile to stylist services/portfolio/reviews).
- Catalog references use restrict delete from `ServiceCatalog` to avoid deleting canonical services that are already referenced.
- For favorites/reviews that reference other principals, delete behaviors are configured to preserve integrity and avoid accidental broad cascades.

## 8) Notes for reviewers

- This is persistence/schema-focused work; business API behavior should be reviewed separately.
- Initial schema is represented by migration:
  - `backend/Infrastructure/Persistence/Migrations/20260809053411_InitialCreate.cs`
- EF configuration discovery is done through:
  - `ApplyConfigurationsFromAssembly` in `AppDbContext`.

## 9) Quick validation commands

From `backend/`:

```powershell
dotnet build
dotnet ef database update
docker compose exec -T db psql -U kurle -d kurle_dev -c "\dt"
```

Expected result includes tables:
- `Users`
- `ClientProfiles`
- `StylistProfiles`
- `ServiceCatalog`
- `StylistServices`
- `ServiceAddons`
- `StylistPortfolios`
- `StylistReviews`
- `ClientPreferredServices`
- `ClientFavoriteStylists`
