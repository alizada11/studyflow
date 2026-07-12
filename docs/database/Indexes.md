# StudyFlow Index Strategy

This document recommends indexes for production performance. It does not implement them.

## Indexing Principles

Every user-owned table should support fast owner-scoped access. Most primary app queries begin with `user_id`, so composite indexes place `user_id` first.

Use partial indexes for active, pending, or non-archived data because those are the most common mobile queries.

Use descending timestamp indexes for feed-like and history-like screens.

Avoid indexing every foreign key blindly. Index foreign keys when they are used for filtering, joining, or cascade performance.

## Recommended Indexes by Table

### profiles

- Primary key: `(id)`.

Why: direct lookup for the current account.

### user_preferences

- Primary key: `(user_id)`.

Why: loaded once during app bootstrap or settings access.

### subjects

- `(user_id, archived_at, sort_order)`.
- Unique partial: `(user_id, lower(name)) where archived_at is null`.

Why: supports subject lists, archive filtering, manual order, and active-name uniqueness.

### tags

- Unique: `(user_id, lower(name))`.

Why: prevents duplicate labels and supports tag lookup by name.

### study_tasks

- `(user_id, status, due_at)`.
- `(user_id, subject_id, status)`.
- Partial: `(user_id, due_at) where archived_at is null`.
- Partial: `(user_id, scheduled_start_at, scheduled_end_at) where archived_at is null`.

Why: supports task inboxes, upcoming deadlines, subject task views, and calendar planning.

### task_tags

- Primary key: `(task_id, tag_id)`.
- `(user_id, tag_id)`.
- `(user_id, task_id)`.

Why: supports looking up tasks by tag and rendering tags for a task without cross-user scans.

### calendar_events

- `(user_id, starts_at, ends_at)`.
- `(user_id, event_type, starts_at)`.
- `(user_id, subject_id, starts_at)`.

Why: calendar range queries dominate this table. Event type and subject filters need compound indexes.

### study_sessions

- `(user_id, started_at desc)`.
- `(user_id, subject_id, started_at desc)`.
- `(user_id, task_id, started_at desc)`.
- Partial: `(user_id, started_at desc) where session_type = 'focus'`.

Why: supports recent activity, subject analytics, task effort summaries, and focus-only statistics.

### notes

- Partial: `(user_id, updated_at desc) where archived_at is null`.
- `(user_id, subject_id, updated_at desc)`.
- GIN full-text: `to_tsvector('simple', coalesce(title,'') || ' ' || coalesce(body,''))`.

Why: notes are commonly listed by recency and searched by title/body.

### note_tags

- Primary key: `(note_id, tag_id)`.
- `(user_id, tag_id)`.
- `(user_id, note_id)`.

Why: supports tag filtering and tag rendering for notes.

### flashcard_decks

- `(user_id, subject_id, updated_at desc)`.
- Unique partial: `(user_id, lower(name)) where archived_at is null`.

Why: deck lists are usually grouped by subject and sorted by recent activity.

### flashcards

- `(user_id, deck_id, status)`.
- Partial: `(user_id, due_at) where status = 'active'`.
- `(user_id, last_reviewed_at desc)`.

Why: due-card retrieval must be fast, especially as card counts grow.

### flashcard_reviews

- `(user_id, reviewed_at desc)`.
- `(flashcard_id, reviewed_at desc)`.
- `(user_id, flashcard_id, reviewed_at desc)`.

Why: supports review history, card-level review timelines, and daily analytics.

### goals

- `(user_id, status, starts_on, ends_on)`.
- `(user_id, subject_id, status)`.

Why: active goals and subject-scoped goals are common dashboard queries.

### achievements

- Unique: `(key)`.
- `(active, category)`.

Why: achievement definitions are filtered by availability and category.

### user_achievements

- Unique: `(user_id, achievement_id)`.
- `(user_id, unlocked_at desc)`.

Why: prevents duplicate progress rows and supports achievement history.

### daily_statistics

- Unique: `(user_id, stat_date)`.
- `(user_id, stat_date desc)`.

Why: daily dashboards, streaks, and history charts query by date range.

### notifications

- `(user_id, read_at, created_at desc)`.
- Partial: `(delivery_status, scheduled_for) where delivery_status = 'pending'`.
- `(user_id, scheduled_for desc)`.

Why: supports notification inboxes and efficient background delivery jobs.

### subscriptions

- `(user_id, status)`.
- Unique partial: `(provider, provider_subscription_id) where provider_subscription_id is not null`.
- `(status, current_period_end)`.

Why: supports account entitlement lookup, webhook idempotency, and renewal/expiry jobs.

### ai_credit_ledger

- `(user_id, created_at desc)`.
- `(user_id, transaction_type, created_at desc)`.

Why: ledger history and balance calculations are user-scoped and time-ordered.

### file_uploads

- Unique: `(bucket_id, storage_path)`.
- `(user_id, created_at desc)`.
- `(user_id, entity_type, entity_id)`.

Why: supports file metadata lookup by owner, related entity, and storage object.

## Query Performance Decisions

Dashboard data should use `daily_statistics` instead of recalculating all sessions, tasks, and reviews on every launch.

Calendar views should query bounded time ranges using `starts_at` and `ends_at`; never fetch all events for a user.

Flashcard due queues should query `flashcards` with `status = 'active' and due_at <= now()` and rely on the partial due index.

Search should begin with PostgreSQL full-text search for notes. If global search expands later, add a dedicated search document table rather than duplicating GIN indexes across every feature table.

Ledger and review tables should be append-heavy. Index them for user-time queries and avoid frequent updates.

## Storage Buckets

### avatars

Purpose: Profile images.

Visibility: Public or signed read depending on product privacy. Default recommendation is private with signed URLs.

Path pattern:

```txt
{user_id}/profile/{file_id}-{filename}
```

Allowed MIME types:

- `image/jpeg`
- `image/png`
- `image/webp`

Maximum size: 5 MB.

### note-attachments

Purpose: Files attached to notes.

Visibility: Private.

Path pattern:

```txt
{user_id}/notes/{note_id}/{file_id}-{filename}
```

Allowed MIME types:

- `image/jpeg`
- `image/png`
- `image/webp`
- `application/pdf`
- `text/plain`

Maximum size: 25 MB.

### study-materials

Purpose: Future uploads for subjects, tasks, and flashcards.

Visibility: Private.

Path pattern:

```txt
{user_id}/{entity_type}/{entity_id}/{file_id}-{filename}
```

Allowed MIME types:

- `image/jpeg`
- `image/png`
- `image/webp`
- `application/pdf`
- `text/plain`
- `application/vnd.openxmlformats-officedocument.wordprocessingml.document`

Maximum size: 50 MB.

## Storage Design Decisions

Storage metadata is mirrored in `file_uploads` so the app can query ownership, related entities, file names, and visibility without listing storage paths.

Private buckets are the default because study material may include personal academic records.

Object paths start with `user_id` to make Storage RLS simple and auditable.
