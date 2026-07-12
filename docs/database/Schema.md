# StudyFlow Database Schema

This document defines the production database design for StudyFlow. It is not a migration file.

Conventions used throughout:

- Primary keys are `uuid`.
- Timestamps use `timestamptz`.
- Every table includes `created_at` and `updated_at`.
- User-owned tables include `user_id uuid not null`.
- User-owned rows reference `auth.users(id)` with `on delete cascade` unless noted.
- Feature references generally use `on delete set null` when historical records should survive deletion of the parent concept.

## 1. profiles

Purpose: App-facing account profile for a Supabase auth user.

| Column                  |        Type | Nullable | Default | Notes                               |
| ----------------------- | ----------: | -------: | ------- | ----------------------------------- |
| id                      |        uuid |       no | none    | Primary key, FK to `auth.users(id)` |
| display_name            |        text |      yes | null    | User-visible name                   |
| avatar_url              |        text |      yes | null    | Public or signed URL                |
| university_name         |        text |      yes | null    | Optional profile metadata           |
| major                   |        text |      yes | null    | Optional profile metadata           |
| onboarding_completed_at | timestamptz |      yes | null    | Null until complete                 |
| created_at              | timestamptz |       no | now()   | Creation time                       |
| updated_at              | timestamptz |       no | now()   | Last update time                    |

Constraints:

- Primary key: `id`.
- FK: `id -> auth.users(id) on delete cascade`.
- `char_length(display_name) <= 80`.

Indexes:

- Primary key on `id`.

## 2. user_preferences

Purpose: Stores durable app preferences.

| Column                  |        Type | Nullable | Default    | Notes                               |
| ----------------------- | ----------: | -------: | ---------- | ----------------------------------- |
| user_id                 |        uuid |       no | none       | Primary key, FK to `auth.users(id)` |
| theme_mode              |        text |       no | `'system'` | `system`, `light`, `dark`           |
| week_starts_on          |    smallint |       no | `1`        | 0 Sunday through 6 Saturday         |
| default_session_minutes |    smallint |       no | `25`       | Pomodoro focus length               |
| default_break_minutes   |    smallint |       no | `5`        | Pomodoro break length               |
| daily_goal_minutes      |     integer |       no | `120`      | Default daily target                |
| notification_enabled    |     boolean |       no | `true`     | Master notification preference      |
| timezone                |        text |       no | `'UTC'`    | IANA timezone                       |
| created_at              | timestamptz |       no | now()      | Creation time                       |
| updated_at              | timestamptz |       no | now()      | Last update time                    |

Constraints:

- Primary key: `user_id`.
- FK: `user_id -> auth.users(id) on delete cascade`.
- `theme_mode in ('system', 'light', 'dark')`.
- `week_starts_on between 0 and 6`.
- `default_session_minutes between 5 and 180`.
- `default_break_minutes between 1 and 60`.
- `daily_goal_minutes between 0 and 1440`.

Indexes:

- Primary key on `user_id`.

## 3. subjects

Purpose: Academic subjects/courses.

| Column      |        Type | Nullable | Default           | Notes                    |
| ----------- | ----------: | -------: | ----------------- | ------------------------ |
| id          |        uuid |       no | gen_random_uuid() | Primary key              |
| user_id     |        uuid |       no | none              | Owner                    |
| name        |        text |       no | none              | Subject name             |
| code        |        text |      yes | null              | Course code              |
| color_key   |        text |       no | `'blue'`          | Token key, not raw color |
| icon_key    |        text |      yes | null              | Token key                |
| archived_at | timestamptz |      yes | null              | Soft archive             |
| sort_order  |     integer |       no | `0`               | Manual ordering          |
| created_at  | timestamptz |       no | now()             | Creation time            |
| updated_at  | timestamptz |       no | now()             | Last update time         |

Constraints:

- Primary key: `id`.
- FK: `user_id -> auth.users(id) on delete cascade`.
- Unique active subject name per user: partial unique index on `(user_id, lower(name)) where archived_at is null`.
- `char_length(name) between 1 and 120`.

Indexes:

- `(user_id, archived_at, sort_order)`.
- `(user_id, lower(name)) where archived_at is null`.

## 4. tags

Purpose: User-owned labels reusable across tasks and notes.

| Column     |        Type | Nullable | Default           | Notes            |
| ---------- | ----------: | -------: | ----------------- | ---------------- |
| id         |        uuid |       no | gen_random_uuid() | Primary key      |
| user_id    |        uuid |       no | none              | Owner            |
| name       |        text |       no | none              | Label text       |
| color_key  |        text |       no | `'neutral'`       | Token key        |
| created_at | timestamptz |       no | now()             | Creation time    |
| updated_at | timestamptz |       no | now()             | Last update time |

Constraints:

- Primary key: `id`.
- FK: `user_id -> auth.users(id) on delete cascade`.
- Unique `(user_id, lower(name))`.
- `char_length(name) between 1 and 40`.

Indexes:

- `(user_id, lower(name)) unique`.

## 5. study_tasks

Purpose: Assignments, readings, exam prep, and study todos.

| Column             |        Type | Nullable | Default           | Notes                                      |
| ------------------ | ----------: | -------: | ----------------- | ------------------------------------------ |
| id                 |        uuid |       no | gen_random_uuid() | Primary key                                |
| user_id            |        uuid |       no | none              | Owner                                      |
| subject_id         |        uuid |      yes | null              | Optional subject                           |
| goal_id            |        uuid |      yes | null              | Optional related goal                      |
| title              |        text |       no | none              | Task title                                 |
| description        |        text |      yes | null              | Task details                               |
| status             |        text |       no | `'todo'`          | `todo`, `in_progress`, `done`, `cancelled` |
| priority           |        text |       no | `'medium'`        | `low`, `medium`, `high`, `urgent`          |
| due_at             | timestamptz |      yes | null              | Deadline                                   |
| scheduled_start_at | timestamptz |      yes | null              | Optional planned start                     |
| scheduled_end_at   | timestamptz |      yes | null              | Optional planned end                       |
| estimated_minutes  |     integer |      yes | null              | Planning estimate                          |
| completed_at       | timestamptz |      yes | null              | Completion time                            |
| archived_at        | timestamptz |      yes | null              | Soft archive                               |
| created_at         | timestamptz |       no | now()             | Creation time                              |
| updated_at         | timestamptz |       no | now()             | Last update time                           |

Constraints:

- Primary key: `id`.
- FK: `user_id -> auth.users(id) on delete cascade`.
- FK: `subject_id -> subjects(id) on delete set null`.
- FK: `goal_id -> goals(id) on delete set null`.
- `status in ('todo', 'in_progress', 'done', 'cancelled')`.
- `priority in ('low', 'medium', 'high', 'urgent')`.
- `estimated_minutes is null or estimated_minutes between 1 and 10080`.
- `scheduled_end_at is null or scheduled_start_at is null or scheduled_end_at > scheduled_start_at`.
- `completed_at is null or status = 'done'`.

Indexes:

- `(user_id, status, due_at)`.
- `(user_id, subject_id, status)`.
- `(user_id, due_at) where archived_at is null`.
- `(user_id, scheduled_start_at, scheduled_end_at) where archived_at is null`.

## 6. task_tags

Purpose: Many-to-many join between tasks and tags.

| Column     |        Type | Nullable | Default | Notes                                  |
| ---------- | ----------: | -------: | ------- | -------------------------------------- |
| task_id    |        uuid |       no | none    | FK to task                             |
| tag_id     |        uuid |       no | none    | FK to tag                              |
| user_id    |        uuid |       no | none    | Owner denormalized for RLS and indexes |
| created_at | timestamptz |       no | now()   | Creation time                          |
| updated_at | timestamptz |       no | now()   | Last update time                       |

Constraints:

- Primary key: `(task_id, tag_id)`.
- FK: `task_id -> study_tasks(id) on delete cascade`.
- FK: `tag_id -> tags(id) on delete cascade`.
- FK: `user_id -> auth.users(id) on delete cascade`.

Indexes:

- `(user_id, tag_id)`.
- `(user_id, task_id)`.

## 7. calendar_events

Purpose: Calendar blocks for study plans, deadlines, sessions, and reminders.

| Column          |        Type | Nullable | Default           | Notes                                                            |
| --------------- | ----------: | -------: | ----------------- | ---------------------------------------------------------------- |
| id              |        uuid |       no | gen_random_uuid() | Primary key                                                      |
| user_id         |        uuid |       no | none              | Owner                                                            |
| subject_id      |        uuid |      yes | null              | Optional subject                                                 |
| task_id         |        uuid |      yes | null              | Optional task                                                    |
| title           |        text |       no | none              | Event title                                                      |
| description     |        text |      yes | null              | Event details                                                    |
| event_type      |        text |       no | `'study_block'`   | `study_block`, `deadline`, `class`, `exam`, `reminder`, `custom` |
| starts_at       | timestamptz |       no | none              | Start                                                            |
| ends_at         | timestamptz |       no | none              | End                                                              |
| all_day         |     boolean |       no | `false`           | All-day event                                                    |
| recurrence_rule |        text |      yes | null              | Future RRULE support                                             |
| timezone        |        text |       no | `'UTC'`           | Event timezone                                                   |
| created_at      | timestamptz |       no | now()             | Creation time                                                    |
| updated_at      | timestamptz |       no | now()             | Last update time                                                 |

Constraints:

- Primary key: `id`.
- FK: `user_id -> auth.users(id) on delete cascade`.
- FK: `subject_id -> subjects(id) on delete set null`.
- FK: `task_id -> study_tasks(id) on delete set null`.
- `ends_at > starts_at`.
- `event_type in ('study_block', 'deadline', 'class', 'exam', 'reminder', 'custom')`.

Indexes:

- `(user_id, starts_at, ends_at)`.
- `(user_id, event_type, starts_at)`.
- `(user_id, subject_id, starts_at)`.

## 8. study_sessions

Purpose: Pomodoro/focus session history.

| Column             |        Type | Nullable | Default           | Notes                                   |
| ------------------ | ----------: | -------: | ----------------- | --------------------------------------- |
| id                 |        uuid |       no | gen_random_uuid() | Primary key                             |
| user_id            |        uuid |       no | none              | Owner                                   |
| subject_id         |        uuid |      yes | null              | Optional subject                        |
| task_id            |        uuid |      yes | null              | Optional task                           |
| session_type       |        text |       no | `'focus'`         | `focus`, `short_break`, `long_break`    |
| status             |        text |       no | `'completed'`     | `completed`, `cancelled`, `interrupted` |
| started_at         | timestamptz |       no | none              | Start                                   |
| ended_at           | timestamptz |      yes | null              | End                                     |
| planned_minutes    |     integer |       no | `25`              | Intended length                         |
| actual_minutes     |     integer |       no | `0`               | Completed length                        |
| interruption_count |     integer |       no | `0`               | Distraction tracking                    |
| notes              |        text |      yes | null              | Optional reflection                     |
| created_at         | timestamptz |       no | now()             | Creation time                           |
| updated_at         | timestamptz |       no | now()             | Last update time                        |

Constraints:

- Primary key: `id`.
- FK: `user_id -> auth.users(id) on delete cascade`.
- FK: `subject_id -> subjects(id) on delete set null`.
- FK: `task_id -> study_tasks(id) on delete set null`.
- `session_type in ('focus', 'short_break', 'long_break')`.
- `status in ('completed', 'cancelled', 'interrupted')`.
- `planned_minutes between 1 and 180`.
- `actual_minutes between 0 and 180`.
- `interruption_count >= 0`.
- `ended_at is null or ended_at >= started_at`.

Indexes:

- `(user_id, started_at desc)`.
- `(user_id, subject_id, started_at desc)`.
- `(user_id, task_id, started_at desc)`.
- `(user_id, started_at desc) where session_type = 'focus'`.

## 9. notes

Purpose: User notes connected to subjects or study work.

| Column      |        Type | Nullable | Default           | Notes                  |
| ----------- | ----------: | -------: | ----------------- | ---------------------- |
| id          |        uuid |       no | gen_random_uuid() | Primary key            |
| user_id     |        uuid |       no | none              | Owner                  |
| subject_id  |        uuid |      yes | null              | Optional subject       |
| title       |        text |       no | `'Untitled'`      | Note title             |
| body        |        text |      yes | null              | Markdown/plain content |
| pinned      |     boolean |       no | `false`           | Pin state              |
| archived_at | timestamptz |      yes | null              | Soft archive           |
| created_at  | timestamptz |       no | now()             | Creation time          |
| updated_at  | timestamptz |       no | now()             | Last update time       |

Constraints:

- Primary key: `id`.
- FK: `user_id -> auth.users(id) on delete cascade`.
- FK: `subject_id -> subjects(id) on delete set null`.
- `char_length(title) between 1 and 160`.

Indexes:

- `(user_id, updated_at desc) where archived_at is null`.
- `(user_id, subject_id, updated_at desc)`.
- GIN full-text index on `to_tsvector('simple', coalesce(title,'') || ' ' || coalesce(body,''))`.

## 10. note_tags

Purpose: Many-to-many join between notes and tags.

| Column     |        Type | Nullable | Default | Notes                                  |
| ---------- | ----------: | -------: | ------- | -------------------------------------- |
| note_id    |        uuid |       no | none    | FK to note                             |
| tag_id     |        uuid |       no | none    | FK to tag                              |
| user_id    |        uuid |       no | none    | Owner denormalized for RLS and indexes |
| created_at | timestamptz |       no | now()   | Creation time                          |
| updated_at | timestamptz |       no | now()   | Last update time                       |

Constraints:

- Primary key: `(note_id, tag_id)`.
- FK: `note_id -> notes(id) on delete cascade`.
- FK: `tag_id -> tags(id) on delete cascade`.
- FK: `user_id -> auth.users(id) on delete cascade`.

Indexes:

- `(user_id, tag_id)`.
- `(user_id, note_id)`.

## 11. flashcard_decks

Purpose: Groups flashcards.

| Column      |        Type | Nullable | Default           | Notes            |
| ----------- | ----------: | -------: | ----------------- | ---------------- |
| id          |        uuid |       no | gen_random_uuid() | Primary key      |
| user_id     |        uuid |       no | none              | Owner            |
| subject_id  |        uuid |      yes | null              | Optional subject |
| name        |        text |       no | none              | Deck name        |
| description |        text |      yes | null              | Deck description |
| archived_at | timestamptz |      yes | null              | Soft archive     |
| created_at  | timestamptz |       no | now()             | Creation time    |
| updated_at  | timestamptz |       no | now()             | Last update time |

Constraints:

- Primary key: `id`.
- FK: `user_id -> auth.users(id) on delete cascade`.
- FK: `subject_id -> subjects(id) on delete set null`.
- Unique active deck name per user: `(user_id, lower(name)) where archived_at is null`.
- `char_length(name) between 1 and 120`.

Indexes:

- `(user_id, subject_id, updated_at desc)`.
- `(user_id, lower(name)) where archived_at is null`.

## 12. flashcards

Purpose: Individual flashcards.

| Column           |         Type | Nullable | Default           | Notes                             |
| ---------------- | -----------: | -------: | ----------------- | --------------------------------- |
| id               |         uuid |       no | gen_random_uuid() | Primary key                       |
| user_id          |         uuid |       no | none              | Owner                             |
| deck_id          |         uuid |       no | none              | Parent deck                       |
| front            |         text |       no | none              | Prompt                            |
| back             |         text |       no | none              | Answer                            |
| hint             |         text |      yes | null              | Optional hint                     |
| status           |         text |       no | `'active'`        | `active`, `suspended`, `archived` |
| due_at           |  timestamptz |      yes | now()             | Next review due                   |
| interval_days    |      integer |       no | `0`               | SRS interval                      |
| ease_factor      | numeric(4,2) |       no | `2.50`            | SRS ease                          |
| review_count     |      integer |       no | `0`               | Cached count                      |
| last_reviewed_at |  timestamptz |      yes | null              | Last review                       |
| created_at       |  timestamptz |       no | now()             | Creation time                     |
| updated_at       |  timestamptz |       no | now()             | Last update time                  |

Constraints:

- Primary key: `id`.
- FK: `user_id -> auth.users(id) on delete cascade`.
- FK: `deck_id -> flashcard_decks(id) on delete cascade`.
- `status in ('active', 'suspended', 'archived')`.
- `interval_days >= 0`.
- `ease_factor between 1.30 and 3.50`.
- `review_count >= 0`.
- `char_length(front) > 0`.
- `char_length(back) > 0`.

Indexes:

- `(user_id, deck_id, status)`.
- `(user_id, due_at) where status = 'active'`.
- `(user_id, last_reviewed_at desc)`.

## 13. flashcard_reviews

Purpose: Immutable flashcard review history.

| Column                 |        Type | Nullable | Default           | Notes                           |
| ---------------------- | ----------: | -------: | ----------------- | ------------------------------- |
| id                     |        uuid |       no | gen_random_uuid() | Primary key                     |
| user_id                |        uuid |       no | none              | Owner                           |
| flashcard_id           |        uuid |       no | none              | Reviewed card                   |
| rating                 |    smallint |       no | none              | 1 again, 2 hard, 3 good, 4 easy |
| reviewed_at            | timestamptz |       no | now()             | Review time                     |
| response_ms            |     integer |      yes | null              | Optional response time          |
| previous_interval_days |     integer |      yes | null              | Before review                   |
| next_interval_days     |     integer |      yes | null              | After review                    |
| created_at             | timestamptz |       no | now()             | Creation time                   |
| updated_at             | timestamptz |       no | now()             | Last update time                |

Constraints:

- Primary key: `id`.
- FK: `user_id -> auth.users(id) on delete cascade`.
- FK: `flashcard_id -> flashcards(id) on delete cascade`.
- `rating between 1 and 4`.
- `response_ms is null or response_ms >= 0`.
- `previous_interval_days is null or previous_interval_days >= 0`.
- `next_interval_days is null or next_interval_days >= 0`.

Indexes:

- `(user_id, reviewed_at desc)`.
- `(flashcard_id, reviewed_at desc)`.
- `(user_id, flashcard_id, reviewed_at desc)`.

## 14. goals

Purpose: User goals for study time, streaks, tasks, or subjects.

| Column        |        Type | Nullable | Default           | Notes                                                  |
| ------------- | ----------: | -------: | ----------------- | ------------------------------------------------------ |
| id            |        uuid |       no | gen_random_uuid() | Primary key                                            |
| user_id       |        uuid |       no | none              | Owner                                                  |
| subject_id    |        uuid |      yes | null              | Optional subject                                       |
| title         |        text |       no | none              | Goal title                                             |
| goal_type     |        text |       no | none              | `minutes`, `tasks`, `sessions`, `streak`, `flashcards` |
| target_value  |     integer |       no | none              | Target amount                                          |
| current_value |     integer |       no | `0`               | Cached progress                                        |
| period        |        text |       no | `'custom'`        | `daily`, `weekly`, `monthly`, `custom`                 |
| starts_on     |        date |       no | current_date      | Start date                                             |
| ends_on       |        date |      yes | null              | Optional end date                                      |
| status        |        text |       no | `'active'`        | `active`, `completed`, `paused`, `cancelled`           |
| completed_at  | timestamptz |      yes | null              | Completion time                                        |
| created_at    | timestamptz |       no | now()             | Creation time                                          |
| updated_at    | timestamptz |       no | now()             | Last update time                                       |

Constraints:

- Primary key: `id`.
- FK: `user_id -> auth.users(id) on delete cascade`.
- FK: `subject_id -> subjects(id) on delete set null`.
- `goal_type in ('minutes', 'tasks', 'sessions', 'streak', 'flashcards')`.
- `period in ('daily', 'weekly', 'monthly', 'custom')`.
- `status in ('active', 'completed', 'paused', 'cancelled')`.
- `target_value > 0`.
- `current_value >= 0`.
- `ends_on is null or ends_on >= starts_on`.

Indexes:

- `(user_id, status, starts_on, ends_on)`.
- `(user_id, subject_id, status)`.

## 15. achievements

Purpose: Global achievement definitions.

| Column       |        Type | Nullable | Default           | Notes                                             |
| ------------ | ----------: | -------: | ----------------- | ------------------------------------------------- |
| id           |        uuid |       no | gen_random_uuid() | Primary key                                       |
| key          |        text |       no | none              | Stable achievement key                            |
| title        |        text |       no | none              | Display title                                     |
| description  |        text |       no | none              | Display description                               |
| category     |        text |       no | none              | `streak`, `focus`, `tasks`, `flashcards`, `goals` |
| icon_key     |        text |       no | none              | Design-system icon key                            |
| target_value |     integer |       no | `1`               | Unlock threshold                                  |
| active       |     boolean |       no | `true`            | Available to earn                                 |
| created_at   | timestamptz |       no | now()             | Creation time                                     |
| updated_at   | timestamptz |       no | now()             | Last update time                                  |

Constraints:

- Primary key: `id`.
- Unique `key`.
- `category in ('streak', 'focus', 'tasks', 'flashcards', 'goals')`.
- `target_value > 0`.

Indexes:

- `(active, category)`.
- Unique `(key)`.

## 16. user_achievements

Purpose: Per-user achievement progress and unlock state.

| Column         |        Type | Nullable | Default           | Notes                  |
| -------------- | ----------: | -------: | ----------------- | ---------------------- |
| id             |        uuid |       no | gen_random_uuid() | Primary key            |
| user_id        |        uuid |       no | none              | Owner                  |
| achievement_id |        uuid |       no | none              | Achievement definition |
| progress_value |     integer |       no | `0`               | Current progress       |
| unlocked_at    | timestamptz |      yes | null              | Unlock time            |
| created_at     | timestamptz |       no | now()             | Creation time          |
| updated_at     | timestamptz |       no | now()             | Last update time       |

Constraints:

- Primary key: `id`.
- FK: `user_id -> auth.users(id) on delete cascade`.
- FK: `achievement_id -> achievements(id) on delete cascade`.
- Unique `(user_id, achievement_id)`.
- `progress_value >= 0`.

Indexes:

- `(user_id, unlocked_at desc)`.
- Unique `(user_id, achievement_id)`.

## 17. daily_statistics

Purpose: Daily rollups for fast dashboards and streaks.

| Column                  |        Type | Nullable | Default           | Notes                   |
| ----------------------- | ----------: | -------: | ----------------- | ----------------------- |
| id                      |        uuid |       no | gen_random_uuid() | Primary key             |
| user_id                 |        uuid |       no | none              | Owner                   |
| stat_date               |        date |       no | none              | User-local date         |
| focus_minutes           |     integer |       no | `0`               | Completed focus minutes |
| session_count           |     integer |       no | `0`               | Focus sessions          |
| task_completed_count    |     integer |       no | `0`               | Completed tasks         |
| flashcard_review_count  |     integer |       no | `0`               | Reviews                 |
| flashcard_correct_count |     integer |       no | `0`               | Ratings 3 or 4          |
| streak_day              |     boolean |       no | `false`           | Counts toward streak    |
| created_at              | timestamptz |       no | now()             | Creation time           |
| updated_at              | timestamptz |       no | now()             | Last update time        |

Constraints:

- Primary key: `id`.
- FK: `user_id -> auth.users(id) on delete cascade`.
- Unique `(user_id, stat_date)`.
- All count/minute fields `>= 0`.
- `flashcard_correct_count <= flashcard_review_count`.

Indexes:

- Unique `(user_id, stat_date)`.
- `(user_id, stat_date desc)`.

## 18. notifications

Purpose: Scheduled and delivered in-app/push notification records.

| Column              |        Type | Nullable | Default           | Notes                                                         |
| ------------------- | ----------: | -------: | ----------------- | ------------------------------------------------------------- |
| id                  |        uuid |       no | gen_random_uuid() | Primary key                                                   |
| user_id             |        uuid |       no | none              | Owner                                                         |
| subject_id          |        uuid |      yes | null              | Optional subject context                                      |
| task_id             |        uuid |      yes | null              | Optional task context                                         |
| type                |        text |       no | none              | `task_due`, `study_reminder`, `goal`, `achievement`, `system` |
| title               |        text |       no | none              | Notification title                                            |
| body                |        text |      yes | null              | Notification body                                             |
| scheduled_for       | timestamptz |      yes | null              | Delivery target                                               |
| sent_at             | timestamptz |      yes | null              | Sent time                                                     |
| read_at             | timestamptz |      yes | null              | Read time                                                     |
| delivery_status     |        text |       no | `'pending'`       | `pending`, `sent`, `failed`, `cancelled`                      |
| provider_message_id |        text |      yes | null              | Push provider id                                              |
| created_at          | timestamptz |       no | now()             | Creation time                                                 |
| updated_at          | timestamptz |       no | now()             | Last update time                                              |

Constraints:

- Primary key: `id`.
- FK: `user_id -> auth.users(id) on delete cascade`.
- FK: `subject_id -> subjects(id) on delete set null`.
- FK: `task_id -> study_tasks(id) on delete set null`.
- `type in ('task_due', 'study_reminder', 'goal', 'achievement', 'system')`.
- `delivery_status in ('pending', 'sent', 'failed', 'cancelled')`.

Indexes:

- `(user_id, read_at, created_at desc)`.
- `(delivery_status, scheduled_for) where delivery_status = 'pending'`.
- `(user_id, scheduled_for desc)`.

## 19. subscriptions

Purpose: Subscription state for billing integration.

| Column                   |        Type | Nullable | Default           | Notes                                                                |
| ------------------------ | ----------: | -------: | ----------------- | -------------------------------------------------------------------- |
| id                       |        uuid |       no | gen_random_uuid() | Primary key                                                          |
| user_id                  |        uuid |       no | none              | Owner                                                                |
| provider                 |        text |       no | none              | `apple`, `google`, `stripe`, `manual`                                |
| provider_customer_id     |        text |      yes | null              | External customer id                                                 |
| provider_subscription_id |        text |      yes | null              | External subscription id                                             |
| plan_key                 |        text |       no | none              | Internal plan key                                                    |
| status                   |        text |       no | `'inactive'`      | `inactive`, `trialing`, `active`, `past_due`, `cancelled`, `expired` |
| current_period_start     | timestamptz |      yes | null              | Period start                                                         |
| current_period_end       | timestamptz |      yes | null              | Period end                                                           |
| cancel_at_period_end     |     boolean |       no | `false`           | Cancellation flag                                                    |
| created_at               | timestamptz |       no | now()             | Creation time                                                        |
| updated_at               | timestamptz |       no | now()             | Last update time                                                     |

Constraints:

- Primary key: `id`.
- FK: `user_id -> auth.users(id) on delete cascade`.
- `provider in ('apple', 'google', 'stripe', 'manual')`.
- `status in ('inactive', 'trialing', 'active', 'past_due', 'cancelled', 'expired')`.
- `current_period_end is null or current_period_start is null or current_period_end > current_period_start`.

Indexes:

- `(user_id, status)`.
- `(provider, provider_subscription_id)` unique where `provider_subscription_id is not null`.
- `(status, current_period_end)`.

## 20. ai_credit_ledger

Purpose: Future append-only AI credit accounting.

| Column           |        Type | Nullable | Default           | Notes                                                  |
| ---------------- | ----------: | -------: | ----------------- | ------------------------------------------------------ |
| id               |        uuid |       no | gen_random_uuid() | Primary key                                            |
| user_id          |        uuid |       no | none              | Owner                                                  |
| transaction_type |        text |       no | none              | `grant`, `usage`, `refund`, `adjustment`, `expiration` |
| amount           |     integer |       no | none              | Positive or negative delta                             |
| balance_after    |     integer |      yes | null              | Optional snapshot                                      |
| source           |        text |      yes | null              | Reason or subsystem                                    |
| metadata         |       jsonb |       no | `'{}'::jsonb`     | Future details                                         |
| created_at       | timestamptz |       no | now()             | Creation time                                          |
| updated_at       | timestamptz |       no | now()             | Last update time                                       |

Constraints:

- Primary key: `id`.
- FK: `user_id -> auth.users(id) on delete cascade`.
- `transaction_type in ('grant', 'usage', 'refund', 'adjustment', 'expiration')`.
- `amount <> 0`.
- `balance_after is null or balance_after >= 0`.

Indexes:

- `(user_id, created_at desc)`.
- `(user_id, transaction_type, created_at desc)`.

## 21. file_uploads

Purpose: Metadata for future Supabase Storage uploads.

| Column            |        Type | Nullable | Default           | Notes                                             |
| ----------------- | ----------: | -------: | ----------------- | ------------------------------------------------- |
| id                |        uuid |       no | gen_random_uuid() | Primary key                                       |
| user_id           |        uuid |       no | none              | Owner                                             |
| bucket_id         |        text |       no | none              | Storage bucket                                    |
| storage_path      |        text |       no | none              | Object path                                       |
| original_filename |        text |       no | none              | Client filename                                   |
| content_type      |        text |      yes | null              | MIME type                                         |
| size_bytes        |      bigint |       no | none              | File size                                         |
| entity_type       |        text |      yes | null              | `note`, `profile`, `subject`, `task`, `flashcard` |
| entity_id         |        uuid |      yes | null              | Related entity id                                 |
| visibility        |        text |       no | `'private'`       | `private`, `public`                               |
| checksum_sha256   |        text |      yes | null              | Integrity metadata                                |
| created_at        | timestamptz |       no | now()             | Creation time                                     |
| updated_at        | timestamptz |       no | now()             | Last update time                                  |

Constraints:

- Primary key: `id`.
- FK: `user_id -> auth.users(id) on delete cascade`.
- Unique `(bucket_id, storage_path)`.
- `size_bytes > 0`.
- `visibility in ('private', 'public')`.
- `entity_type is null or entity_type in ('note', 'profile', 'subject', 'task', 'flashcard')`.
- `entity_type is null and entity_id is null or entity_type is not null and entity_id is not null`.

Indexes:

- `(user_id, created_at desc)`.
- `(user_id, entity_type, entity_id)`.
- Unique `(bucket_id, storage_path)`.

## Updated At Strategy

Every table has `updated_at`. In implementation, use one shared trigger function to set `updated_at = now()` on update. Append-only tables such as `flashcard_reviews` and `ai_credit_ledger` still include `updated_at` for uniform auditability, but application code should treat them as immutable.

## Cascade Strategy

Rows owned directly by a user cascade when the user is deleted.

Child rows that cannot stand without the parent cascade, such as `flashcards` under `flashcard_decks`, `flashcard_reviews` under `flashcards`, and tag joins.

Historical rows that should remain useful after deleting a context use `on delete set null`, such as sessions referencing a subject or task.
