# StudyFlow Row Level Security

This document defines the intended Supabase Row Level Security strategy. It does not implement policies.

## Global RLS Principles

Enable RLS on every application table.

User-owned tables use `user_id = auth.uid()` for select, insert, update, and delete.

Tables keyed directly by auth user id, such as `profiles.id` and `user_preferences.user_id`, use that id as the ownership check.

Global catalog tables are readable by authenticated users, but writable only by service-role/admin processes.

Anonymous public access is denied by default.

## Policy Matrix

| Table             | RLS Strategy                               | Owner Access                                                                      | Public Access                                          | Admin/Service Access                 |
| ----------------- | ------------------------------------------ | --------------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------ |
| profiles          | User owns row where `id = auth.uid()`      | Select, insert, update own profile; delete handled by auth cascade                | None                                                   | Full                                 |
| user_preferences  | User owns row where `user_id = auth.uid()` | Select, insert, update, delete own preferences                                    | None                                                   | Full                                 |
| subjects          | User-owned by `user_id`                    | Full CRUD own rows                                                                | None                                                   | Full                                 |
| tags              | User-owned by `user_id`                    | Full CRUD own rows                                                                | None                                                   | Full                                 |
| study_tasks       | User-owned by `user_id`                    | Full CRUD own rows                                                                | None                                                   | Full                                 |
| task_tags         | User-owned by denormalized `user_id`       | Full CRUD own joins                                                               | None                                                   | Full                                 |
| calendar_events   | User-owned by `user_id`                    | Full CRUD own rows                                                                | None                                                   | Full                                 |
| study_sessions    | User-owned by `user_id`                    | Full CRUD own rows                                                                | None                                                   | Full                                 |
| notes             | User-owned by `user_id`                    | Full CRUD own rows                                                                | None                                                   | Full                                 |
| note_tags         | User-owned by denormalized `user_id`       | Full CRUD own joins                                                               | None                                                   | Full                                 |
| flashcard_decks   | User-owned by `user_id`                    | Full CRUD own rows                                                                | None                                                   | Full                                 |
| flashcards        | User-owned by `user_id`                    | Full CRUD own rows                                                                | None                                                   | Full                                 |
| flashcard_reviews | User-owned by `user_id`                    | Select and insert own reviews; updates/deletes should be restricted or admin-only | None                                                   | Full                                 |
| goals             | User-owned by `user_id`                    | Full CRUD own rows                                                                | None                                                   | Full                                 |
| achievements      | Global catalog                             | Authenticated users can select active rows                                        | No anonymous access unless marketing requires it later | Full writes                          |
| user_achievements | User-owned by `user_id`                    | Select own rows; inserts/updates preferably service-controlled                    | None                                                   | Full                                 |
| daily_statistics  | User-owned by `user_id`                    | Select own rows; writes preferably service-controlled                             | None                                                   | Full                                 |
| notifications     | User-owned by `user_id`                    | Select/update read state own rows; inserts preferably service-controlled          | None                                                   | Full                                 |
| subscriptions     | User-owned by `user_id`                    | Select own subscription rows only                                                 | None                                                   | Full writes through billing webhooks |
| ai_credit_ledger  | User-owned by `user_id`                    | Select own ledger only                                                            | None                                                   | Full writes through service role     |
| file_uploads      | User-owned by `user_id`                    | Full CRUD own metadata subject to storage rules                                   | None                                                   | Full                                 |

## Insert Rules

For user-owned tables, inserts must require:

```txt
with check (user_id = auth.uid())
```

For `profiles`, inserts must require:

```txt
with check (id = auth.uid())
```

For join tables, the denormalized `user_id` must match `auth.uid()`. Additional implementation policies should ensure the joined parent rows are also owned by the same user.

## Update Rules

Updates must preserve ownership:

```txt
using (user_id = auth.uid())
with check (user_id = auth.uid())
```

Immutable or service-controlled tables should not expose update policies to normal authenticated users:

- `flashcard_reviews`
- `achievements`
- `user_achievements`
- `daily_statistics`
- `subscriptions`
- `ai_credit_ledger`

## Delete Rules

Users may delete their own planning data such as subjects, tasks, notes, decks, flashcards, goals, tags, and notification metadata.

Deletes should be restricted for financial, analytics, or ledger-style records:

- `subscriptions`: service role only.
- `ai_credit_ledger`: service role only.
- `flashcard_reviews`: service role only or no user delete.
- `daily_statistics`: service role only.

## Public Access Rules

No table should allow anonymous public access in the initial product.

If public sharing is added later, create separate share tables with explicit tokens and expiry rather than weakening owner-scoped policies.

## Storage RLS Strategy

Storage object paths should include the owning user id:

```txt
{user_id}/{entity_type}/{entity_id}/{file_id}-{filename}
```

Users may read, write, and delete objects only when the first path segment equals `auth.uid()`.

Public buckets should be avoided for private study data. Avatar files may be public only if the user explicitly chooses public visibility.
