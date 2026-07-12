# StudyFlow Database ERD

This document describes the logical entity relationship design for StudyFlow. It is documentation only and is not a SQL migration.

## Core Ownership Model

StudyFlow is user-owned by default. Most tables include `user_id` and are scoped to a single authenticated account. The app should not rely on cross-user visibility except where explicitly documented for global catalogs such as achievement definitions.

`profiles.id` is designed to reference `auth.users.id` in Supabase, but this document does not implement authentication.

## Entity Relationship Overview

```txt
auth.users
  1 -> 1 profiles
  1 -> 1 user_preferences
  1 -> many subjects
  1 -> many study_tasks
  1 -> many calendar_events
  1 -> many study_sessions
  1 -> many notes
  1 -> many flashcard_decks
  1 -> many flashcards
  1 -> many flashcard_reviews
  1 -> many goals
  1 -> many daily_statistics
  1 -> many notifications
  1 -> many subscriptions
  1 -> many ai_credit_ledger
  1 -> many file_uploads

subjects
  1 -> many study_tasks
  1 -> many calendar_events
  1 -> many study_sessions
  1 -> many notes
  1 -> many flashcard_decks
  1 -> many goals

study_tasks
  many -> many tags through task_tags
  1 -> many study_sessions
  1 -> many calendar_events

calendar_events
  many -> 1 subjects
  many -> 1 study_tasks

notes
  many -> many tags through note_tags
  many -> 1 subjects

flashcard_decks
  1 -> many flashcards
  many -> 1 subjects

flashcards
  1 -> many flashcard_reviews

achievements
  1 -> many user_achievements

tags
  many -> many study_tasks through task_tags
  many -> many notes through note_tags
```

## Mermaid ERD

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : owns
  AUTH_USERS ||--|| USER_PREFERENCES : owns
  AUTH_USERS ||--o{ SUBJECTS : owns
  AUTH_USERS ||--o{ STUDY_TASKS : owns
  AUTH_USERS ||--o{ CALENDAR_EVENTS : owns
  AUTH_USERS ||--o{ STUDY_SESSIONS : owns
  AUTH_USERS ||--o{ NOTES : owns
  AUTH_USERS ||--o{ FLASHCARD_DECKS : owns
  AUTH_USERS ||--o{ FLASHCARDS : owns
  AUTH_USERS ||--o{ FLASHCARD_REVIEWS : owns
  AUTH_USERS ||--o{ GOALS : owns
  AUTH_USERS ||--o{ DAILY_STATISTICS : owns
  AUTH_USERS ||--o{ NOTIFICATIONS : owns
  AUTH_USERS ||--o{ SUBSCRIPTIONS : owns
  AUTH_USERS ||--o{ AI_CREDIT_LEDGER : owns
  AUTH_USERS ||--o{ FILE_UPLOADS : owns
  AUTH_USERS ||--o{ TAGS : owns

  SUBJECTS ||--o{ STUDY_TASKS : groups
  SUBJECTS ||--o{ CALENDAR_EVENTS : contextualizes
  SUBJECTS ||--o{ STUDY_SESSIONS : contextualizes
  SUBJECTS ||--o{ NOTES : groups
  SUBJECTS ||--o{ FLASHCARD_DECKS : groups
  SUBJECTS ||--o{ GOALS : scopes

  STUDY_TASKS ||--o{ STUDY_SESSIONS : tracked_by
  STUDY_TASKS ||--o{ CALENDAR_EVENTS : scheduled_as
  STUDY_TASKS ||--o{ TASK_TAGS : tagged
  TAGS ||--o{ TASK_TAGS : applied_to

  NOTES ||--o{ NOTE_TAGS : tagged
  TAGS ||--o{ NOTE_TAGS : applied_to

  FLASHCARD_DECKS ||--o{ FLASHCARDS : contains
  FLASHCARDS ||--o{ FLASHCARD_REVIEWS : reviewed_by

  ACHIEVEMENTS ||--o{ USER_ACHIEVEMENTS : awarded_as
  GOALS ||--o{ STUDY_TASKS : may_generate
```

## Relationship Decisions

`subjects` are the primary academic grouping. Tasks, sessions, notes, decks, and goals can reference a subject, but subject references are nullable to allow inbox-style capture.

`study_tasks` can be scheduled through `calendar_events`, but task due dates live on the task itself. This separates planning from calendar representation.

`study_sessions` represent actual logged focus work. They optionally connect to a subject and task because students may start ad hoc sessions.

`flashcard_decks` group cards. Reviews are stored separately from cards to preserve review history and support spaced-repetition algorithms later.

`achievements` are global definitions. `user_achievements` records ownership and progress per user.

`daily_statistics` is a rollup table. It exists for performance and analytics stability, even though much of it can be derived from sessions and reviews.

`ai_credit_ledger` is append-only by design. It supports future AI features without requiring a mutable balance table as the source of truth.

`file_uploads` stores metadata only. Binary data belongs in Supabase Storage buckets.
