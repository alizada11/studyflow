# Design Guidelines

StudyFlow should feel structured, calm, and fast. The system favors high contrast, restrained surfaces, precise spacing, and motion that clarifies state rather than decorating it.

## Page Padding

Compact screens use 16px horizontal padding. Dense utility views may use 12px when content benefits from tighter scanning. Expanded layouts use 24px to 32px.

## Card Spacing

Cards use 16px internal padding by default. Dense cards may use 12px. Card gaps use 12px or 16px depending on information density.

## List Spacing

List rows use 12px to 16px vertical padding. Related rows may use dividers; unrelated groups should use section spacing of 24px or more.

## Grid Spacing

Use 8px, 12px, 16px, or 24px grid gaps. All spacing should come from the 8-point spacing system unless optical alignment requires a 4px adjustment.

## Icon Sizes

Inline icons: 16px or 20px.

Navigation and primary actions: 24px.

Large illustrative icons: 32px.

## Touch Target Sizes

Interactive elements must be at least 44px by 44px. Dense visual elements may appear smaller only when their hit area remains 44px.

## Accessibility Rules

Text and meaningful UI controls must meet WCAG AA contrast. Do not communicate state by color alone. Every icon-only action needs an accessible label.

Support dynamic text where feasible. Do not clip text inside buttons or cards. Form fields require visible labels and clear error messaging.

## Dark Mode Behavior

Dark mode is not an inverted light theme. Use `background`, `surface`, and `surfaceElevated` to create depth. Borders should remain visible but quiet. Shadows should be reduced and paired with surface contrast.

## Keyboard Behavior

Inputs must stay visible when the keyboard opens. Primary form actions should remain reachable without covering active fields. Dismiss the keyboard only on explicit user intent or safe background taps.

## Safe Area Rules

Screens and overlays must respect device safe areas. Bottom actions, FABs, tabs, and sheets need safe-area padding. Full-bleed visual content may extend into unsafe areas only when controls remain protected.

## Scroll Behavior

Scrollable content should preserve clear top and bottom breathing room. Avoid nested scroll views unless the interaction requires it. Pull-to-refresh should be used only where data refresh is meaningful.

## Animation Rules

Use 100ms for immediate feedback, 200ms for small state changes, 300ms for standard transitions, and 500ms for large entrance or exit motion.

Motion should communicate cause and effect. Respect reduced-motion preferences and avoid looping decorative animation in productivity surfaces.
