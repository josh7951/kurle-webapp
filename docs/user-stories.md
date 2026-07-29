# Kurle — User Stories (MVP)

Grouped by role and mapped to the mockup pages. These stories double as the checklist
for the future GraphQL API contract — each story implies queries/mutations noted inline.

## Client

### Onboarding & auth

- As a visitor, I can see what Kurle is for on the landing page so I understand the value before signing up. *(no API)*
- As a visitor, I can sign in with Google, Apple, or Facebook so I don't need a password. *(mutation: `socialLogin(provider)`)*

### Discover (Home)

- As a client, I can browse popular curly/coily styles in a grid so I can get inspired. *(query: `popularStyles`)*
- As a client, I can search by style, service, or shop name with filters (services, care needs, rating, distance). *(query: `searchBusinesses(filters)`)*
- As a client who isn't sure what I want, I can take a quiz that turns my answers into search filters. *(query: `quizQuestions`; client-side mapping to filters)*

### Request flow

- As a client, I can select one **or more** services I want before requesting. *(local state → mutation input)*
- As a client, I can send my service request to nearby matching barbers with one tap. *(mutation: `createServiceRequest(tagIds, location)`)*
- As a client, after requesting I see confirmation plus the list of matching shops so I can also reach out directly. *(query: `matchingBusinesses(tagIds)`)*

### Business detail

- As a client, I can view a shop's profile: cover photo, name, rating, review count, and verified badge. *(query: `business(id)`)*
- As a client, I can browse the shop's work photos with style tags and per-photo ratings.
- As a client, I can press-and-hold any service tag to see details, pricing, and prep notes.
- As a client, I can see business hours (today highlighted), contact info, socials, booking notes, and licensing.
- As a client, I can Add Review / Contact / open Map / Save / Share from action buttons. *(mutations: `createReview`, `saveBusiness`; deep links for map/share)*

### Tabs

- As a client, I can see upcoming and past sessions with status (requested / confirmed / completed / cancelled). *(query: `mySessions`)*
- As a client, I can message shops and read replies in my Inbox. *(query: `myThreads`; mutation: `sendMessage`)*
- As a client, I can view my saved shops and styles under Favorites. *(query: `myFavorites`)*
- As a client, I can manage my profile, hair profile (curl type, length, sensitivities), notifications, location radius, linked accounts, privacy, and accessibility settings under Me. *(mutations: `updateProfile`, `updateHairProfile`, …)*
- As a client, I can log out or delete my account.

## Barber / Business (stub — next phase)

- As a barber, I can see incoming service requests and accept/decline with a proposed time. *(query: `incomingRequests`; mutation: `respondToRequest`)*
- As a barber, I can edit my business profile: name, cover, address, hours, contacts, socials, licensing. *(mutation: `updateBusiness`)*
- As a barber, I can manage my services catalog (specialty/amenity/care tags + pricing, duration, notes). *(mutation: `setBusinessTags`)*
- As a barber, I can upload work photos and tag them with services. *(mutation: `uploadBusinessPhoto`)*
- As a barber, I can reply to client messages.
- As a barber, I can submit license documents to request the verified badge. *(mutation: `requestVerification`)*

## Admin / Customer Service (stub — next phase)

- As an admin, I can review verification requests and grant/revoke verified badges. *(query: `verificationQueue`; mutation: `resolveVerification`)*
- As an admin, I can handle reported photos, reviews, and messages. *(query: `reports`; mutation: `resolveReport`)*
- As an admin, I can search, suspend, or restore user and business accounts.
- As an admin, I can work support tickets with status tracking.
- As an admin, I can manage the global tag catalog (the source of truth for Specialty / Amenity / Care tags). *(mutations: `createTag`, `updateTag`, `archiveTag`)*
- As an admin, I can view basic analytics: requests sent, match rate, active businesses per area.

## Flow notes / decisions

- **Multi-select services** confirmed: a request can bundle several services (e.g., braids + edge trim).
- Quiz answers map onto the same `SearchFilters` used by manual search — one search pipeline.
- Suggested (not yet built): guest browsing with a login gate on request/favorite; quiz result saved as a reusable "Style Profile" chip on Home.
