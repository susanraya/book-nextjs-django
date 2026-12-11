# Product Requirements

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Summary

### REQ-STACK-001 · approved · source: requirements:technology-stack

Product owner approved an exact technology stack: Django backend, Next.js frontend, PostgreSQL database, hosted on AWS. No substitutions permitted.

- Backend: Django 5.1
- Frontend: Next.js 15
- Database: PostgreSQL 16 -- chosen because the data is a clean relational shape (users own shelves, shelves own books) and the app's rules (unique shelf names per user, 50-book cap, cascade delete of books when a shelf is deleted) can be enforced by PostgreSQL itself at the data layer, not just in app code.
- Cloud: AWS -- a small private web app with a Postgres database needs somewhere to run the web server plus a managed database; AWS provides both (managed Postgres via RDS, simple app hosting) and comfortably covers tens-to-low-thousands of users without over-provisioning.

### REQ-SVC-001 · approved · source: requirements:technology-stack

Only two infrastructure services are implied by the approved stack: a managed PostgreSQL database and web/app hosting on AWS.

- Managed PostgreSQL database (RDS) to hold all application data (users, shelves, books).
- Simple application hosting on AWS to run the Django backend and serve/host the Next.js frontend.
No other services (email, payments, file storage) are in scope.

**Related:** REQ-STACK-001

### REQ-SCOPE-001 · approved · source: requirements:scope-delivery

Lightweight delivery scope, version 1, approved. Defines what is built now (accounts, shelves, books, privacy, capacity limit) versus explicitly excluded (email, payments, file uploads).

In scope: email/password sign-up, sign-in, sign-out; sign-in page shown to all signed-out visitors; private per-user data (other users' shelves/books return 'not found'); create/rename/delete a shelf (name up to 100 chars, unique per user, 'name is taken' on duplicate); add/edit/delete books (required title and author, default not-read); view a shelf's books newest-first with title, author, read-status; toggle read/not-read; delete a shelf cascades to delete its books; full-shelf rejection with 'shelf is full'; email+password login with hashed passwords and session cookies; shelf capacity fixed at 50 via non-editable server setting (MAX_BOOKS_PER_SHELF); free app, no billing; responsive browser-based web app for desktop and mobile; small-scale personal app with no availability/performance targets.
Out of scope: email/notifications, payments, and file uploads (e.g. book cover images) -- not designed or built in this version. No email verification or password reset by email.

### REQ-FEAT-001 · approved · source: requirements:functional-signin-accounts

Sign-in & accounts feature group: email/password sign-up, sign-in, sign-out, and restricting signed-out visitors to the sign-in/sign-up pages only, with no email-based recovery.

- Create an account: signed-out visitor signs up with email + password; missing/malformed email or missing password rejected with a correction message; email already registered rejected with 'already in use' message; successful sign-up signs the person in immediately, no email confirmation.
- Sign in: registered user signs in with email + password; non-matching credentials result in not signed in plus a failure message.
- Sign out: ends the session and returns the user to the sign-in page.
- Sign-in page only when signed out: signed-out visitors can reach only sign-in/sign-up; any other page redirects to sign-in and shows no shelf/book data.
- No email recovery: no email verification step and no forgot-password/reset-by-email flow anywhere, because email is out of scope.

### REQ-FEAT-002 · approved · source: requirements:functional-my-shelves

My shelves feature group: viewing, creating, renaming, and deleting shelves, each scoped privately to the owning user.

- View my shelves: signed-in user sees only shelves they created; no other user's shelves appear.
- Create a shelf: non-empty name, at most 100 characters; empty/too-long name rejected with a validity message; duplicate name (for that user) rejected with 'name is taken'.
- Rename a shelf: same validation rules as create; duplicate name among the user's own shelves rejected with 'name is taken'.
- Delete a shelf and its books: deleting a shelf also removes every book it contains; the shelf no longer appears in the user's account.

### REQ-FEAT-003 · approved · source: requirements:functional-books-on-a-shelf

Books on a shelf feature group: adding, viewing, editing, toggling read status, deleting books, and enforcing the shelf capacity limit.

- Add a book to a shelf: required title and author; new book defaults to not-read; missing title or author rejected with a message that both are required.
- Shelf capacity limit: at most MAX_BOOKS_PER_SHELF books (default 50); adding to a full shelf rejected with 'shelf is full'; deleting a book from a full shelf allows another to be added.
- View a shelf's books newest-first: ordered by when added, newest first; each entry shows title, author, and read/not-read status.
- Edit a book's title and author: both must remain non-empty; empty title or author rejected with a 'both required' message.
- Mark a book read or not-read: toggle between the two states, new status shown on the shelf.
- Delete a book: removed from the shelf's list.

### REQ-FEAT-004 · approved · source: requirements:functional-platform-settings

Platform & settings feature group: server-side shelf capacity configuration and explicit absence of out-of-scope features.

- Server-side shelf capacity setting: per-shelf book limit is a server-side configuration value defaulting to 50; adjustable in configuration only, never editable in the UI.
- Excluded features absent: no billing, subscription, or payment step; no email, notification, or file-upload features (e.g. book cover images).

### REQ-NFR-001 · approved · source: requirements:NFR-001

Privacy: a user can see and change only their own shelves and books.

Any request for a shelf or book belonging to someone else returns 'not found' and reveals nothing about it, so one user cannot see or infer another user's data.

### REQ-NFR-002 · approved · source: requirements:NFR-002

Security: passwords are stored only as secure hashes, never in readable form.

User passwords are never stored in readable/plaintext form; they are kept only in securely hashed form.

### REQ-NFR-003 · approved · source: requirements:NFR-003

Security: sessions expire after inactivity and end fully on sign-out, without relying on cross-site cookies.

A signed-in user's session becomes invalid after a configured period of inactivity and must be renewed by signing in again. Signing out ends the session; any attempt to reuse an ended or stale session is rejected as unauthenticated. Signed-out visitors and direct data requests without a valid session are refused. Session security does not depend on the browser sending cookies between separate web and API addresses.

### REQ-NFR-004 · approved · source: requirements:NFR-004

Security: sign-in failure messages do not reveal whether an email address is registered.

When sign-in fails, the message shown gives no indication of whether the submitted email address exists as an account.

### REQ-NFR-005 · approved · source: requirements:NFR-005

Usability: the app is responsive on both desktop and mobile browsers.

On desktop every screen is usable and readable without horizontal scrolling; on mobile the layout adapts to the smaller screen with all actions still usable.

### REQ-NFR-006 · approved · source: requirements:NFR-006

Availability: shelves and books are durably stored so data persists across sign-out/sign-in.

Shelves and books are durably persisted so that a user's data remains available after they sign out and sign back in.

### REQ-NFR-007 · approved · source: requirements:NFR-007

Performance (accepted risk): no hard performance or availability targets are set for this version.

As a small-scale personal app expected to serve tens to low-thousands of users with modest data each, no hard performance or availability targets are set for this version. This is an accepted risk, not a guarantee.
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start summary -->
**Requirements version:** v1  
**Delivery scope:** lightweight  
**Approved:** 2026-12-11

**Capabilities in scope:** Email and password sign-up, sign-in and sign-out, Sign-in page shown to all signed-out visitors, Private per-user data (another person's shelf or book returns 'not found'), Create a shelf with a name of up to 100 characters, Reject a duplicate shelf name with 'name is taken', Add a book with required title and author (defaults to not-read), View a shelf's books newest-first with title, author and read-status, Toggle a book between read and not-read, Edit a book's title and author, Delete a book, Rename a shelf under the same name rules, Delete a shelf and all the books it contains, Reject adding to a full shelf with 'shelf is full', Email and password login with hashed passwords and session cookies, No email verification or password reset (email is out of scope), Shelf capacity fixed at 50 books via server setting, not editable, New books default to not-read, newest-first by when added, Free app with no billing or subscription, Responsive browser-based web app for desktop and mobile, Small-scale personal app with no availability or performance targets

**Approved technology stack:**

| Layer | Choice | Rationale |
|---|---|---|
| backend | Django | — |
| cloud | AWS | A small private web app with a PostgreSQL database needs somewhere to run the web server and a managed database, and AWS covers both with managed Postgres (RDS) and simple app hosting. It is the available option and comfortably handles your tens-to-low-thousands of users with room to grow, without over-provisioning. |
| database | PostgreSQL | Your data is a clean relational shape — users own shelves, shelves own books — and your rules depend on exactly that: per-user unique shelf names, counting books against the 50 limit, and deleting a shelf removing its books. PostgreSQL enforces uniqueness and cascade deletes for you at the data layer, so these rules hold even if application code has a bug. It was already assumed and is the right fit. |
| frontend | Next.js | — |
<!-- sdlc:auto:end summary -->

<!-- sdlc:auto:start epics -->
## EPIC-001: Account Access and Authentication

Email and password sign-up, sign-in and sign-out for a personal bookshelf app. Signed-out visitors see only the sign-in page. Passwords are stored hashed. Because email is out of scope, there is no email verification or password reset flow.

### US-001: Sign up with email and password

**Priority:** critical

> As a new visitor, I want to create an account with my email and a password, so that I can have my own private bookshelf.

| ID | Given | When | Then |
|---|---|---|---|
| AC-001 | I am a signed-out visitor on the sign-up page | I submit a valid, not-yet-registered email and a password | my account is created, my password is stored only in securely hashed form, and I am signed in |
| AC-002 | I am on the sign-up page | I submit an email that is already registered | the account is not created and I am told the email is already in use |
| AC-003 | I am on the sign-up page | I submit with a missing or malformed email, or a missing password | the account is not created and I am told what to correct |
| AC-004 | the assumption that email is out of scope | I complete sign-up | no verification email is sent and my account is usable immediately without email confirmation |

### US-002: Sign in to my account

**Priority:** critical

> As a registered user, I want to sign in with my email and password, so that I can access my shelves and books.

| ID | Given | When | Then |
|---|---|---|---|
| AC-005 | I am a signed-out user with a registered account | I submit my correct email and password | I am signed in and a session is started |
| AC-006 | I am on the sign-in page | I submit an email and password that do not match a registered account | I am not signed in and I am shown a sign-in failure message that does not reveal whether the email exists |

### US-003: Sign out of my account

**Priority:** high

> As a signed-in user, I want to sign out, so that my session ends and no one using my device can reach my data.

| ID | Given | When | Then |
|---|---|---|---|
| AC-007 | I am signed in | I sign out | my session is ended and I am returned to the sign-in page |
| AC-008 | I have just signed out | I try to open any shelf or book page | I am shown the sign-in page instead |

### US-004: Signed-out visitors see only the sign-in page

**Priority:** critical

> As a signed-out visitor, I want to be limited to the sign-in (and sign-up) pages, so that no bookshelf data is reachable without signing in.

| ID | Given | When | Then |
|---|---|---|---|
| AC-009 | I am not signed in | I request any application page other than sign-in or sign-up | I am redirected to the sign-in page and no shelf or book data is shown |
| AC-010 | I am not signed in | I request an application data endpoint directly | the request is rejected as unauthenticated |

### US-005: Sessions expire and end securely

**Priority:** high

> As a signed-in user, I want my session to expire and to end when I sign out, so that a left-open or stale session cannot be used to reach my data.

| ID | Given | When | Then |
|---|---|---|---|
| AC-011 | I am signed in | my session has been inactive beyond the configured session lifetime | my session is no longer valid and I must sign in again to continue |
| AC-012 | I have signed out | an attempt is made to reuse my previous session | the attempt is rejected and treated as unauthenticated |
| AC-013 | the assumption that web pages and the API run on different web addresses | session security is implemented | it does not rely on the browser sending cross-site cookies between the two addresses |

### US-006: No password reset or email verification

**Priority:** low

> As a user, I want to understand that there is no email-based verification or password reset, so that I know account recovery by email is not available in this version.

| ID | Given | When | Then |
|---|---|---|---|
| AC-014 | the assumption that email/notifications are out of scope | I use the app | there is no email verification step and no 'forgot password' / password-reset-by-email flow offered anywhere |

## EPIC-002: Private Per-User Data

Each signed-in person privately manages only their own shelves and books. Another person's shelf or book is never visible and returns 'not found'.

### US-007: See only my own shelves and books

**Priority:** critical

> As a signed-in user, I want to see and manage only my own shelves and books, so that my reading data stays private.

| ID | Given | When | Then |
|---|---|---|---|
| AC-015 | I am signed in | I view my shelves | only shelves I created are listed, and no other user's shelves appear |
| AC-016 | I am signed in and viewing a shelf | the books are listed | only books I added to that shelf are shown |

### US-008: Another user's shelf or book returns not found

**Priority:** critical

> As a signed-in user, I want any attempt to access data I do not own to behave as if it does not exist, so that I cannot see or infer another person's data.

| ID | Given | When | Then |
|---|---|---|---|
| AC-017 | I am signed in | I request a shelf that belongs to another user, by its identifier | the app returns 'not found' and reveals nothing about that shelf |
| AC-018 | I am signed in | I request, edit, or delete a book that belongs to another user | the app returns 'not found' and the book is not changed |

## EPIC-003: Shelf Management

Users create, rename and delete shelves. Shelf names are at most 100 characters and must be unique per user (duplicate rejected with 'name is taken'). Deleting a shelf also deletes its books. Each shelf holds at most MAX_BOOKS_PER_SHELF books (server-configured, default 50).

### US-009: Create a shelf

**Priority:** critical

> As a signed-in user, I want to create a shelf with a name, so that I can organise my books.

| ID | Given | When | Then |
|---|---|---|---|
| AC-019 | I am signed in | I create a shelf with a non-empty name of at most 100 characters that I do not already use | the shelf is created and appears in my list of shelves |
| AC-020 | I am signed in | I try to create a shelf with a name longer than 100 characters or with an empty name | the shelf is not created and I am told to provide a valid name of at most 100 characters |
| AC-021 | I already have a shelf with a given name | I try to create another shelf with the same name | the shelf is not created and I am shown the message that the name is taken |

### US-010: Rename a shelf

**Priority:** medium

> As a signed-in user, I want to rename one of my shelves, so that I can correct or update its name.

| ID | Given | When | Then |
|---|---|---|---|
| AC-022 | I own a shelf | I rename it to a non-empty name of at most 100 characters that I do not already use for another shelf | the shelf name is updated |
| AC-023 | I own a shelf | I rename it to a name longer than 100 characters or to an empty name | the rename is rejected and I am told to provide a valid name of at most 100 characters |
| AC-024 | I already have another shelf with a given name | I rename a shelf to that same name | the rename is rejected and I am shown the message that the name is taken |

### US-011: Delete a shelf and its books

**Priority:** medium

> As a signed-in user, I want to delete a shelf, so that I can remove shelves I no longer need.

| ID | Given | When | Then |
|---|---|---|---|
| AC-025 | I own a shelf that contains books | I delete the shelf | the shelf and all books it contains are removed and no longer appear anywhere in my account |
| AC-026 | I have deleted a shelf | I view my shelves | the deleted shelf is no longer listed |

## EPIC-004: Book Management

A book belongs to one shelf and has a required title and author. Users add books (defaulting to not-read), view a shelf's books newest-first with title/author/read-status, edit title/author, toggle read status, and delete books. Adding to a full shelf (MAX_BOOKS_PER_SHELF, default 50) is rejected with 'shelf is full'.

### US-012: Add a book to a shelf

**Priority:** critical

> As a signed-in user, I want to add a book with a title and author to one of my shelves, so that I can track the books on that shelf.

| ID | Given | When | Then |
|---|---|---|---|
| AC-027 | I own a shelf that is not full | I add a book with a non-empty title and a non-empty author | the book is added to that shelf and defaults to not-read |
| AC-028 | I own a shelf that is not full | I try to add a book with a missing title or a missing author | the book is not added and I am told that both title and author are required |

### US-013: Reject adding to a full shelf

**Priority:** high

> As a signed-in user, I want to be prevented from exceeding a shelf's capacity, so that a shelf never holds more than its allowed number of books.

| ID | Given | When | Then |
|---|---|---|---|
| AC-029 | I own a shelf that already holds MAX_BOOKS_PER_SHELF books (default 50) | I try to add another book | the book is not added and I am shown the message that the shelf is full |

### US-014: View a shelf's books newest-first

**Priority:** high

> As a signed-in user, I want to view the books on a shelf ordered newest-first with their details, so that I can see my most recently added books at the top.

| ID | Given | When | Then |
|---|---|---|---|
| AC-030 | I own a shelf containing several books added at different times | I view the shelf | its books are listed ordered by when they were added, newest first |
| AC-031 | I am viewing a shelf's books | the list is displayed | each book shows its title, its author, and whether it is read or not-read |

### US-015: Edit a book's title and author

**Priority:** medium

> As a signed-in user, I want to edit a book's title and author after adding it, so that I can fix mistakes or update details.

| ID | Given | When | Then |
|---|---|---|---|
| AC-032 | I own a book | I update its title and/or author to non-empty values | the changes are saved and shown on the shelf |
| AC-033 | I own a book | I try to save it with an empty title or empty author | the change is rejected and I am told that both title and author are required |

### US-016: Toggle a book between read and not-read

**Priority:** medium

> As a signed-in user, I want to mark a book as read or not-read, so that I can track my reading progress.

| ID | Given | When | Then |
|---|---|---|---|
| AC-034 | I own a book that is not-read | I mark it as read | its read-status becomes read and is shown as such on the shelf |
| AC-035 | I own a book that is read | I mark it as not-read | its read-status becomes not-read and is shown as such on the shelf |

### US-017: Delete a book

**Priority:** medium

> As a signed-in user, I want to delete a book from a shelf, so that I can remove books I no longer want to track.

| ID | Given | When | Then |
|---|---|---|---|
| AC-036 | I own a book on a shelf | I delete it | the book is removed from the shelf and no longer appears in the list |
| AC-037 | I delete a book from a shelf that was full | I then add a new book | the add is allowed because the shelf is no longer at capacity |

## EPIC-005: Platform, Configuration and Scope

Non-functional expectations: shelf capacity fixed at 50 via a server-side setting (not user-editable), all data stored in PostgreSQL, delivered as a responsive browser-based web app, free with no billing, and a small-scale personal app with no hard performance/availability targets. Email, notifications, payments and file uploads are out of scope.

### US-018: Shelf capacity is a server-side setting

**Priority:** low

> As a operator of the app, I want shelf capacity to be a server-side configuration value defaulting to 50, so that the limit can be adjusted in config without exposing it to users.

| ID | Given | When | Then |
|---|---|---|---|
| AC-038 | the app is deployed with no override | shelf capacity is applied | MAX_BOOKS_PER_SHELF defaults to 50 |
| AC-039 | the assumption that MAX_BOOKS_PER_SHELF is a server-side config value | a user uses the app | the capacity value is not editable anywhere in the user interface |

### US-019: Responsive web app on desktop and mobile

**Priority:** medium

> As a user, I want to use the app in a browser on both desktop and mobile, so that I can manage my shelves from any device.

| ID | Given | When | Then |
|---|---|---|---|
| AC-040 | I open the app in a desktop browser | I use any screen | the layout is usable and readable without horizontal scrolling |
| AC-041 | the assumption that delivery is a responsive web app, not a native app | I open the app in a mobile browser | the layout adapts to the smaller screen and all actions remain usable |

### US-020: Data stored in PostgreSQL

**Priority:** low

> As a operator of the app, I want all application data stored in PostgreSQL, so that shelves and books are durably persisted.

| ID | Given | When | Then |
|---|---|---|---|
| AC-042 | a user creates shelves and books | the data is persisted | it is stored in PostgreSQL and remains available after the user signs out and back in |

### US-021: Excluded features are not present

**Priority:** low

> As a user, I want the app to stay within its intended free, no-email scope, so that expectations match what is delivered.

| ID | Given | When | Then |
|---|---|---|---|
| AC-043 | the assumption that the app is free with no billing | I use any part of the app | no billing, subscription or payment step is presented |
| AC-044 | the assumption that email, notifications and file uploads are out of scope | I use any part of the app | there are no email/notification features and no file upload (such as book cover image) capability |
<!-- sdlc:auto:end epics -->
