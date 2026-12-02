# Architecture

## Services
- Next.js frontend (UI)
- Express backend (primary business API, auth, RBAC)
- FastAPI python service (analytics, geospatial search)
- PostgreSQL (primary data store)
- Redis (caching/jobs, optional)

## Data Flow
Browser -> Next.js -> Express REST API -> PostgreSQL
Express -> FastAPI (analytics/geospatial) via HTTP

## Domain Modules
Properties, Units, Listings, Inquiries, Site Visits, Applications, Leases, Rent Schedules, Payments, Deposits, Maintenance, Documents, Notifications, Users/RBAC.

## Key Constraints
- A unit cannot have overlapping active leases (enforced in lease service transaction).
- Application/lease lifecycle state machine.
- Resource-level authorization by role and ownership.