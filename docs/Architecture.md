# StudyFlow Architecture

StudyFlow uses a Feature First architecture with Expo Router. The goal is to keep product code organized by user capability while centralizing only stable platform, design-system, and infrastructure concerns.

## Folder Structure

```txt
app/
  _layout.tsx

assets/
  icon.png
  splash-icon.png
  ...

docs/
  Architecture.md
  ComponentStandards.md
  DesignGuidelines.md

src/
  assets/
  components/
  constants/
  features/
  hooks/
  services/
  store/
  theme/
  types/
  utils/
```

## Folder Responsibilities

`app/` contains Expo Router route files and route-level composition only. Route files should be thin and delegate real UI and behavior to feature modules.

`assets/` contains static assets referenced by Expo config and platform tooling, such as app icons and splash images.

`src/assets/` contains app-consumed asset exports when assets need TypeScript-facing grouping.

`src/components/` contains shared, domain-agnostic design-system components only. Components here must not know about study sessions, courses, assignments, authentication, or APIs.

`src/constants/` contains stable constants and environment parsing. Runtime environment values must be validated before use.

`src/features/` contains product features. Each feature owns its screens, local components, hooks, schemas, services, state, and types when those concepts are feature-specific.

Recommended feature shape:

```txt
src/features/example/
  components/
  hooks/
  schemas/
  services/
  store/
  types/
  utils/
  index.ts
```

`src/hooks/` contains reusable hooks that are not tied to one feature.

`src/services/` contains cross-feature infrastructure services such as API clients, storage adapters, notification adapters, analytics adapters, and query-client configuration.

`src/store/` contains app-level Zustand stores only. Prefer feature-local stores for feature-specific state.

`src/theme/` contains design tokens: color, spacing, radius, typography, elevation, shadows, animations, icons, and breakpoints.

`src/types/` contains global TypeScript declarations and truly shared types.

`src/utils/` contains pure, reusable helpers. Utilities must not import React components, stores, or feature modules.

## Dependency Rules

Dependencies flow inward from route composition to features to shared infrastructure.

Allowed:

```txt
app -> src/features
app -> src/components
app -> src/services
features -> src/components
features -> src/hooks
features -> src/services
features -> src/store when state is app-wide
features -> src/theme
features -> src/types
features -> src/utils
components -> src/theme
components -> src/types
hooks -> src/services
services -> src/constants
utils -> src/types
```

Not allowed:

```txt
src/components -> src/features
src/components -> app
src/services -> src/features
src/utils -> src/features
src/store -> app
feature A -> feature B internals
```

Features may import another feature only through that feature's public `index.ts`, and only when the dependency represents a real product relationship approved during design review.

## Feature Boundaries

A feature owns its domain vocabulary, local UI, data mapping, validation schemas, and feature-specific state. Anything used by only one feature stays inside that feature.

Promote code to shared folders only after at least two features need it and the abstraction is stable. Shared code must be domain-neutral and token-driven.

Feature modules should expose a small public API through `index.ts`. Internal folders are private by default.

## Shared Component Rules

Shared components are primitives or patterns, not product experiences. A shared component may be named `Button`, `Card`, `TextField`, `Dialog`, or `EmptyState`; it should not be named `CourseCard` or `AssignmentDialog`.

Shared components must:

- Use semantic theme tokens.
- Support light and dark mode.
- Respect minimum touch targets.
- Expose accessible labels where needed.
- Avoid data fetching and persistence.
- Avoid direct Zustand or TanStack Query usage.
- Accept controlled props for stateful behavior.

## State Management Strategy

Use TanStack Query for server state: remote fetching, caching, invalidation, retries, pagination, and synchronization.

Use Zustand for client state: UI preferences, local app settings, transient cross-screen state, and state that is not naturally server-owned.

Use React Hook Form for form state and Zod for validation schemas.

Use MMKV for fast non-sensitive persisted client state. Use Expo Secure Store for secrets, credentials, and sensitive tokens. Never store secrets in MMKV.

Keep state as close as possible to where it is used. Start local, promote to feature store, then app store only when the sharing boundary is clear.

## Data Flow

User interaction starts in UI components and flows to feature hooks. Feature hooks coordinate form validation, client state, service calls, and query invalidation.

Recommended flow:

```txt
route -> feature container -> feature hook -> service/query/store -> UI update
```

Data should be normalized at service boundaries. UI components should consume view-ready data, not raw transport payloads.

## Error Handling Strategy

Validate external data with Zod at boundaries where runtime shape matters. Convert low-level errors into typed app errors before they reach UI.

Use feature-level error views for recoverable domain failures. Use global error boundaries for unexpected rendering failures. Use snackbars for short-lived action feedback, not for critical errors.

Errors should include a user-safe message, a developer-facing cause when available, and a retry strategy when retry is possible.

## Offline Strategy

StudyFlow should be offline-tolerant. Server state belongs in TanStack Query caches. Durable local state belongs in MMKV. Sensitive values belong in Secure Store.

Offline-first features should queue mutations explicitly and display sync status. Conflicts must be resolved at the feature boundary with deterministic rules.

The UI should distinguish:

- Fresh synced data.
- Cached offline data.
- Pending local changes.
- Failed sync attempts.

## Environment Configuration

Only `EXPO_PUBLIC_*` values may be read by client code. Environment values must be declared in `.env.example`, typed in `src/types/env.d.ts`, and validated in `src/constants/env.ts`.

Do not read `process.env` directly outside the environment module. Import `env` from `@constants`.

## Naming Conventions

Use PascalCase for React components and component files.

Use camelCase for functions, hooks, variables, and object properties.

Use `use` prefixes for hooks.

Use descriptive domain names inside features and generic names in shared folders.

Use semantic token names instead of visual names. Prefer `textSecondary` over `gray600`.

## File Naming Rules

Component files: `PascalCase.tsx`.

Hook files: `useThing.ts`.

Utility files: `camelCase.ts`.

Type files: `thing.types.ts` when local to a feature.

Schema files: `thing.schema.ts`.

Store files: `thing.store.ts`.

Service files: `thing.service.ts`.

Barrel files: `index.ts`.

## Import Rules

Use absolute imports for app code:

```ts
import { spacing } from '@theme';
import { env } from '@constants';
```

Use relative imports only inside the same folder or tightly local module group.

Do not deep-import across feature internals. Import from a feature's public barrel.

Import order:

1. React and React Native.
2. Third-party libraries.
3. App aliases.
4. Relative imports.

## Performance Guidelines

Keep route files small. Lazy-load expensive feature surfaces where possible.

Prefer FlashList or virtualized lists for large collections. Avoid rendering large arrays with plain `ScrollView`.

Memoize expensive derived data, not every component by default.

Use stable keys and avoid inline object creation in hot list rows.

Use Reanimated for gesture-driven and high-frequency animations.

Keep image assets sized appropriately and avoid shipping unused large media.

Minimize app-level providers. Add providers only when they represent truly global infrastructure.
