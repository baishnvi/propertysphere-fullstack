# ER Diagram (Mermaid)

```mermaid
erDiagram
  User ||--o{ Property : owns
  Property ||--o{ Unit : has
  Unit ||--o{ Listing : has
  Listing ||--o{ Inquiry : has
  Listing ||--o{ Application : has
  Application ||--o| Lease : creates
  Unit ||--o{ Lease : has
  Lease ||--o{ RentSchedule : has
  Lease ||--o{ Payment : has
  Lease ||--o{ Deposit : has
  Unit ||--o{ MaintenanceRequest : has
  User ||--o{ Document : has
  User ||--o{ Notification : has
```