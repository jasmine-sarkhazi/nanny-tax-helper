## UI/UX Analysis & Recommendations

Looking at the dashboard in its current empty state (no employee, no employer, no payslips), several friction points stand out. The dashboard shows zeros and a "Generate Payslip" CTA that won't actually work yet, which is confusing for first-time users. Here's a focused set of UX improvements.

### Issues observed

1. **Empty-state confusion** — "Generate Payslip" is the primary CTA even when no employee/employer/onboarding exists. Clicking it leads to a dead end.
2. **Onboarding is buried** — The most important first-time action (complete onboarding) is a small sidebar card on the right, below empty metric cards full of `$0.00`.
3. **Metrics row wastes prime real estate** — Four zero-value cards dominate the fold for new users.
4. **Right sidebar feels disconnected** — Employee, Employer, Onboarding Progress, and Tax Resources are stacked without hierarchy; the edit pencil on Employer is non-obvious while Employee has no edit affordance.
5. **Tab badge `0/6`** uses a solid primary color, signaling "good/active" rather than "needs attention."
6. **No persistent "what to do next"** — once the user has data, there's no nudge for upcoming tax deadlines beyond a small clock line.
7. **Tax Resources duplicated** on Dashboard + Records tabs.
8. **Mobile**: tabs are `grid-cols-3` with a 0/6 badge — Onboarding label wraps awkwardly at narrow widths.

### Proposed changes (frontend only)

**A. First-run experience**
- Detect "not ready to pay" state (no employee OR no employer OR required onboarding steps incomplete).
- Replace the hero CTA card with a **Getting Started** panel: title, 1-line context, a horizontal step pill row (Add Employer → Add Employee → Complete Onboarding → Generate Payslip) with the current step highlighted, and a single primary button that points to the next required action.
- Hide the four metric cards in first-run mode (or collapse to a single subtle "No payroll data yet" line).
- Hide "Recent Payslips" card in first-run; replace with a tip card ("Once you generate your first payslip, recent activity will appear here").

**B. Ready-to-pay experience (data present)**
- Keep current hero with "Generate Payslip" + "Import from Venmo" + deadline.
- Make the deadline a richer **Next Action** strip: shows next quarterly deadline AND the most relevant action (e.g., "File Schedule H by …" or "Pay estimated taxes").
- Reorder metrics: This Month → Payslips → YTD Cost → Taxes Owed (frequency-of-use order).

**C. Onboarding visibility**
- Tab badge: switch from solid `bg-primary` to `bg-warning/bg-amber` while incomplete, then a green check (or hide) when complete. Re-label as "Setup" optionally, or keep "Onboarding · 2/6".
- Add a **sticky "Setup incomplete" banner** at the top of the dashboard (dismissible per session) when onboarding < 6 and user is on Dashboard tab, with a "Continue Setup" button.
- Disable "Generate Payslip" hero button with a tooltip ("Finish setup to enable") when not ready, instead of letting users hit a wall.

**D. Sidebar polish**
- Combine Employee + Employer into a single "Household" card with two compact rows; add a clear edit icon to both (currently only Employer has one).
- Move "Tax Resources" out of sidebar and into a single shared footer on every tab (it doesn't need to live in two places).
- Promote the "Onboarding Progress" card above Employee/Employer when incomplete; demote/remove when complete.

**E. Microcopy & affordances**
- "Net paid" → "Paid to employee" (clearer for non-accountants).
- "YTD Cost" → "Your YTD cost".
- "Taxes Owed" → "Employer taxes (YTD)" — current subtitle is doing the work the label should.
- Add tooltip explainers (`?` icon) to each metric tile.

**F. Mobile**
- Tabs: use shorter labels ("Setup" instead of "Onboarding") and put the count next to it without wrapping.
- Stack the hero buttons full-width on mobile (already partly done) and move the deadline above buttons on small screens so it isn't pushed off-screen.

**G. Accessibility**
- Edit icons need `aria-label`s.
- The amber/warning badge needs sufficient contrast — verify against existing tokens or add one.

### Scope of files to change

- `src/pages/Index.tsx` — main layout reorganization, first-run detection, banner, microcopy, conditional rendering of metrics/recent payslips.
- `src/components/Header.tsx` — possibly add the dismissible setup banner (or inline it in Index).
- New: `src/components/SetupChecklistStrip.tsx` — horizontal step pill row for first-run.
- New: `src/components/HouseholdCard.tsx` — combined Employee/Employer card.
- New: `src/components/TaxResourcesFooter.tsx` — extracted shared footer.
- `src/index.css` / `tailwind.config.ts` — add a `warning` color token pair if not already present (used by the amber badge).

### Out of scope

- No business-logic changes (tax calculation, payslip generation, storage shape).
- No backend or routing changes.
- No new pages.

### Open question

Do you want to **see design directions** (3 rendered visual variations) for the new first-run dashboard before I implement, or should I just build the changes above directly in the existing visual style?
