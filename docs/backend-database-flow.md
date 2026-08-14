# Backend Database Flow

This document explains the current backend database design and how data flows between user accounts, profiles, catalog services, and stylist offerings.

## 1) High-level purpose

- Keep account identity separate from role-specific profile data.
- Standardize service naming through a shared catalog (`ServiceCatalog`) so search/matching is consistent.
- Allow per-stylist pricing and duration overrides for the same standardized service.
- Track lifecycle/audit metadata (`IsActive`, `UpdatedByUserId`) on mutable records so rows can be disabled and attributed without deleting history.

## 2) Main flow

1. A row is created in `Users` for each account.
2. The account gets one profile based on role, and only the profile matching the role is allowed:
   - `ClientProfiles` (1:1 with `Users`, requires `Role = Customer`), or
   - `StylistProfiles` (1:1 with `Users`, requires `Role = Provider`).
   - A user can never have both profiles at once; this exclusivity is enforced in `AppDbContext.SaveChanges`/`SaveChangesAsync`, not by a database constraint.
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
    %% Users.Role determines which profile is allowed: Customer -> ClientProfiles,
    %% Provider -> StylistProfiles. A user may never have both at once (app-enforced).
    Users ||--o| ClientProfiles : has_if_customer
    Users ||--o| StylistProfiles : has_if_provider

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

> `Users` to `ClientProfiles`/`StylistProfiles` are each an independent 1:0..1 relationship at the database level (enforced by the unique index on `UserId`). The two are mutually exclusive in practice: a `User` may have at most one of the two profiles, matching its `Role`. That exclusivity rule is application-level validation, not a database constraint, so it cannot be expressed directly in this diagram.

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
- A `User` may have at most one profile total: `ClientProfile` only if `Role = Customer`, `StylistProfile` only if `Role = Provider`, none if `Role = Admin`. Enforced in `AppDbContext` (`SaveChanges`/`SaveChangesAsync`), not by a database constraint.
- `ServiceCatalog.Name` unique.
- `StylistServices (StylistProfileId, ServiceCatalogId)` unique (no duplicate same-service row per stylist).

## 6) Schema reference (review-oriented)

| Table                     | Purpose                                         | PK   | FKs                                                                                                                | Delete behavior (intent)                                                              | Uniques / Important indexes                            | Audit metadata                                          |
|---------------------------|-------------------------------------------------|------|--------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------|--------------------------------------------------------|----------------------------------------------------------|
| `Users`                   | Account identity/auth root                      | `Id` | `UpdatedByUserId -> Users` (self, nullable)                                                                        | Parent/root entity                                                                    | `Email` unique                                         | `IsActive` (default `true`), `UpdatedByUserId`           |
| `ClientProfiles`          | Client role profile                             | `Id` | `UserId -> Users`, `UpdatedByUserId -> Users`                                                                      | Profile removed when owner account is removed                                         | `UserId` unique                                        | `IsActive` (default `true`), `UpdatedByUserId`           |
| `StylistProfiles`         | Stylist role profile                            | `Id` | `UserId -> Users`, `UpdatedByUserId -> Users`                                                                      | Profile removed when owner account is removed                                         | `UserId` unique                                        | `IsActive` (default `true`), `UpdatedByUserId`           |
| `ServiceCatalog`          | Canonical service dictionary                    | `Id` | `UpdatedByUserId -> Users`                                                                                         | Referenced rows are protected (restrict)                                              | `Name` unique                                          | `IsArchived` (existing archive flag), `UpdatedByUserId`  |
| `StylistServices`         | Stylist offer mapped to canonical service       | `Id` | `StylistProfileId -> StylistProfiles`, `ServiceCatalogId -> ServiceCatalog`, `UpdatedByUserId -> Users`            | Owned by stylist profile (cascade); catalog references protected (restrict)           | Unique (`StylistProfileId`, `ServiceCatalogId`)        | `IsActive` (default `true`), `UpdatedByUserId`           |
| `ServiceAddons`           | Optional stylist add-ons tied to a base service | `Id` | `StylistProfileId -> StylistProfiles`, `StylistServiceId -> StylistServices`, `ServiceCatalogId -> ServiceCatalog` | Owned path cascades; catalog references protected (restrict)                          | Indexes on FK columns (via EF defaults)                | none (append-only, no `UpdatedAt`)                       |
| `StylistPortfolios`       | Stylist work samples/images                     | `Id` | `StylistProfileId -> StylistProfiles`                                                                              | Cascade from stylist profile                                                          | Index on `StylistProfileId`                            | none (append-only, no `UpdatedAt`)                       |
| `StylistReviews`          | Client-written reviews for stylists             | `Id` | `StylistProfileId -> StylistProfiles`, `ReviewerClientProfileId -> ClientProfiles`                                  | Cascade on strict ownership; non-owner links configured to avoid broad cascades       | Indexes on FK columns                                  | none (append-only, no `UpdatedAt`)                       |
| `ClientPreferredServices` | Client preferences by canonical service         | `Id` | `ClientProfileId -> ClientProfiles`, `ServiceCatalogId -> ServiceCatalog`                                          | Client-owned rows cascade; catalog references protected (restrict)                    | Indexes on FK columns (consider unique pair if needed) | none (simple join row, no timestamps)                    |
| `ClientFavoriteStylists`  | Client saved/favorited stylists                 | `Id` | `ClientProfileId -> ClientProfiles`, `StylistUserId -> Users`                                                      | Client-owned rows cascade; favorited user reference constrained to preserve integrity | Indexes on FK columns (consider unique pair if needed) | none (simple join row, no `UpdatedAt`)                   |

> Note: Exact FK actions are defined in EF configurations and generated migration; this table documents the intended behavior for architecture review.

## 7) Delete behavior (important)

- Profile-owned records use cascade where ownership is strict (for example, stylist profile to stylist services/portfolio/reviews).
- Catalog references use restrict delete from `ServiceCatalog` to avoid deleting canonical services that are already referenced.
- For favorites/reviews that reference other principals, delete behaviors are configured to preserve integrity and avoid accidental broad cascades.

## 8) Audit & lifecycle metadata

- Entities that already track `UpdatedAt` (i.e., rows expected to be edited after creation) also carry:
  - `IsActive` (`bool`, DB default `true`) — lets a row be disabled/hidden without deleting it or its history. Added to `Users`, `ClientProfiles`, `StylistProfiles`, `StylistServices`.
    - `ServiceCatalog` already had an equivalent `IsArchived` flag, so no separate `IsActive` column was added there.
  - `UpdatedByUserId` (`Guid?`, FK -> `Users`, `Restrict` delete) — records which user last modified the row (self-service edit or admin action). Added to `Users` (self-referencing), `ClientProfiles`, `StylistProfiles`, `ServiceCatalog`, `StylistServices`.
- Append-only/simple join tables (`ServiceAddons`, `StylistPortfolios`, `StylistReviews`, `ClientPreferredServices`, `ClientFavoriteStylists`) do not track `UpdatedAt` and were intentionally left without `IsActive`/`UpdatedByUserId` — they are removed/replaced rather than edited in place.
- `UpdatedByUserId` FKs use `DeleteBehavior.Restrict` so deleting the referenced "updater" user cannot cascade-delete unrelated rows they last touched.
- Introduced by migration `AddAuditMetadataFields`.

## 9) Notes for reviewers

- This is persistence/schema-focused work; business API behavior should be reviewed separately.
- Initial schema is represented by migration:
  - `backend/Infrastructure/Persistence/Migrations/20260809053411_InitialCreate.cs`
- Audit/lifecycle metadata columns were added by migration:
  - `backend/Infrastructure/Persistence/Migrations/20260814045209_AddAuditMetadataFields.cs`
- EF configuration discovery is done through:
  - `ApplyConfigurationsFromAssembly` in `AppDbContext`.

## 10) Quick validation commands

From `backend/`:

```powershell
dotnet build
dotnet ef database update
docker compose exec -T db psql -U kurle -d kurle_dev -c "\dt"
```

From the repository root, run the persistence-related unit tests (uses EF Core's in-memory provider, no Docker/DB required):

```powershell
dotnet test backend.Tests/backend.Tests.csproj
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
