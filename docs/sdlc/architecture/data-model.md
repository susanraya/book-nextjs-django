# Data Model

<!-- sdlc:auto:start entities -->
### users

| Field | Type | PK | FK | Nullable |
|---|---|---|---|---|
| id | bigint | True | — | False |
| email | citext | False | — | False |
| password_hash | varchar(255) | False | — | False |
| created_at | timestamptz | False | — | False |

### session_tokens

| Field | Type | PK | FK | Nullable |
|---|---|---|---|---|
| id | bigint | True | — | False |
| user_id | bigint | False | users.id | False |
| token_hash | varchar(255) | False | — | False |
| created_at | timestamptz | False | — | False |
| last_activity_at | timestamptz | False | — | False |
| revoked_at | timestamptz | False | — | True |

### shelves

| Field | Type | PK | FK | Nullable |
|---|---|---|---|---|
| id | bigint | True | — | False |
| user_id | bigint | False | users.id | False |
| name | varchar(100) | False | — | False |
| created_at | timestamptz | False | — | False |

### books

| Field | Type | PK | FK | Nullable |
|---|---|---|---|---|
| id | bigint | True | — | False |
| shelf_id | bigint | False | shelves.id | False |
| title | varchar(255) | False | — | False |
| author | varchar(255) | False | — | False |
| is_read | boolean | False | — | False |
| created_at | timestamptz | False | — | False |
<!-- sdlc:auto:end entities -->

<!-- sdlc:auto:start relationships -->
| Source | Target | Type |
|---|---|---|
| users | session_tokens | one-to-many |
| users | shelves | one-to-many |
| shelves | books | one-to-many |
<!-- sdlc:auto:end relationships -->

<!-- sdlc:auto:start er-diagram -->
```mermaid
erDiagram
  users {
    bigint id PK
    citext email
    varchar_255_ password_hash
    timestamptz created_at
  }
  session_tokens {
    bigint id PK
    bigint user_id FK
    varchar_255_ token_hash
    timestamptz created_at
    timestamptz last_activity_at
    timestamptz revoked_at
  }
  shelves {
    bigint id PK
    bigint user_id FK
    varchar_100_ name
    timestamptz created_at
  }
  books {
    bigint id PK
    bigint shelf_id FK
    varchar_255_ title
    varchar_255_ author
    boolean is_read
    timestamptz created_at
  }
  users ||--o{ session_tokens : "one-to-many"
  users ||--o{ shelves : "one-to-many"
  shelves ||--o{ books : "one-to-many"
```
<!-- sdlc:auto:end er-diagram -->
