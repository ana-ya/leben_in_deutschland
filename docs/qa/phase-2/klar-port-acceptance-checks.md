# Klar port acceptance checks (KP-1 to KP-7)

**Status:** accepted by the owner on 2026-12-01 as acceptance checks for the implementation slices (`docs/qa/phase-2/owner-decisions-pending.md`).

The PR #1 review found seven defects in the Klar 1.2 reference implementation (`design/klar/reference/bundle.js.txt`,
`bundle.css.txt`). The snapshot stays verbatim, so each defect becomes an **acceptance check** of the implementation
slice that first ports the component. Any later slice that uses the component inherits the check through its test.

**Phase 3 instruction:** the capability plan (`docs/mvp-capability-plan.md`) lists each KP id under the slice that first
ports the component. That slice's `tasks.md` writes the test **first** (red against a naive port of the reference),
then fixes the port. A slice that ports a listed component without its KP test is not done.

| Id | Component (first use in the design) | Slices that use it (capability) | Acceptance check | Verified by |
|---|---|---|---|---|
| KP-1 | **Dialog** (S8a overview sheet, S8b submit, S8c leave; S11b delete; S11c language) | exam-simulation; onboarding-and-settings; app-shell | Tab and Shift+Tab cycle only through visible, enabled, sequentially tabbable elements. Elements with `tabindex="-1"` never count, and that includes the options inside an AnswerGroup. From the last real tab stop, Tab wraps to the first one and focus never leaves the dialog. | unit (the trap function) + e2e (S8b with focus on the last button; a dialog containing an AnswerGroup) |
| KP-2 | **Card** (S2 start cards, S3 topic cards, S10) | practice-modes; learning-progress | A Card with `description` but no `title`, `aside` or `eyebrow` renders the description. | unit (render) |
| KP-3 | **Button as a link** (`href`) | app-shell; information-and-legal | While `disabled` or `loading`, the link has no `href`, so middle-click and the context menu cannot navigate. It keeps `aria-disabled="true"` and focusability. | unit + e2e (no navigation on middle-click) |
| KP-4 | **Feedback** (S4 answer feedback; system-message banners) | practice-session; learning-progress (storage and reset banners) | `live={false}` renders `aria-live="off"` (`role="status"` alone is an implicit polite live region). Default Feedback still announces politely once. | unit (attributes) + e2e (live-region announcements) |
| KP-5 | **Countdown** (S8) | exam-simulation | The warning is announced exactly once per crossing of `warnAt`. If the remaining time rises above `warnAt` (for example after a test-clock reset) and crosses it again, the warning is announced again: the live-region text is cleared when the countdown leaves the warning window. | unit with a controlled clock |
| KP-6 | **ProgressRing** (only if a slice uses it; the approved design screens use ProgressBar and StatusBreakdown) | whichever slice first uses it | At 100 % the check icon inside the ring is upright: only the ring's direct SVG child is rotated, also in RTL. | vision-verify screenshot + unit (class or selector) |
| KP-7 | **Button `loading` spinner** | app-shell (NFR-24 reduced motion) | Under `prefers-reduced-motion: reduce` the loading indicator is static (no animation). | e2e with reduced-motion emulation (computed `animation-name` is `none`, or a static indicator is shown) |

Source: the PR #1 review comment and its verification on 2026-12-01, `docs/design-system.md` § Components (port
notes). These checks add no new requirements. Each one makes an existing requirement testable for the ported
component: NFR-18/NFR-19 for KP-1 and KP-3; FR-19 and NFR-22 for KP-4; FR-38 with § 5.1 for KP-5; NFR-24 for KP-7.
KP-2 and KP-6 are rendering correctness for the screens that use the components.
