# Component Standards

StudyFlow components should feel quiet, precise, and premium. Components must use theme tokens, support dark mode, and avoid hardcoded visual values.

## Buttons

Buttons support primary, secondary, tertiary, danger, and ghost variants. Minimum height is 44px. Labels use the `button` typography token. Icons are 20px by default and must be paired with accessible labels when icon-only.

States: default, pressed, focused, disabled, loading.

## Inputs

Inputs use controlled values and surface validation messages explicitly. Minimum height is 44px. Labels sit outside the input. Error, success, disabled, focused, and read-only states must be visually distinct.

Do not place placeholder text as the only label.

## Cards

Cards group related content, not entire page sections. Default radius is 12px or 16px. Use borders for low emphasis and shadows only for elevated overlays or premium summary surfaces.

Cards must have clear internal spacing and should not contain nested cards.

## Badges

Badges communicate status, count, or category. They use semantic colors and concise labels. Do not use badges for primary actions.

## Chips

Chips represent filters, selections, or compact metadata. They support selected, unselected, disabled, and pressed states. Minimum touch target is 44px when interactive.

## Lists

Lists must use stable keys and virtualized rendering for large data. Rows should have predictable height when possible. Leading icons or avatars align to the text block, not the full row height.

## Bottom Sheets

Bottom sheets are for focused secondary tasks. They must respect safe areas, support drag dismissal when appropriate, and avoid containing full navigation flows.

## Dialogs

Dialogs interrupt the user only for confirmation, destructive action, or critical decisions. Use concise titles, direct body copy, and no more than two primary actions.

## Snackbars

Snackbars confirm transient outcomes. They should not block interaction and should not be used for persistent or critical failures.

## Tabs

Tabs switch between peer content areas. Labels must be short. Active state needs both color and shape or weight changes so it is not color-only.

## FAB

FABs are reserved for the dominant creation action in a context. Use one FAB per screen at most. Respect safe area and keyboard avoidance.

## Avatars

Avatars use deterministic fallback initials and semantic background colors. Image avatars must define a loading and failure state.

## Icons

Icons use the `icons` token set. Default size is 20px for inline actions and 24px for primary navigation. Stroke width should stay consistent within a surface.

## Empty States

Empty states explain what is missing and offer one clear next step when appropriate. They must be feature-owned unless the content is generic.

## Loading States

Prefer skeletons for content that has a known layout. Use spinners only for short, indeterminate actions.

## Skeleton Loaders

Skeletons mirror final layout dimensions and avoid layout shift. Animation must respect reduced-motion settings.

## Error Views

Error views include a clear message, recovery action, and optional technical detail only in development. Avoid exposing raw error strings to users.
