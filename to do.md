# Touchline HCI Improvements

Work through this list in order. Check an item only after its acceptance
criteria are verified. Research-backed hypotheses are not treated as proven
conversion improvements until tested with users.

## 1. Fix the measured gold-button contrast failures

- [x] Replace low-contrast white text on Branding gold buttons with a
  contrast-safe foreground. Cover the product quote action, active division
  filters, and quote-form division selector.
- [x] Verify normal text meets WCAG AA contrast in both light and dark themes;
  confirm Signage and Awards button treatments remain unchanged.

## 2. Audit the complete color system

- [x] Check accent-colored text, links, focus indicators, badges, selected and
  disabled states across Hub, Branding, and Signage in both themes.
- [x] Establish semantic foreground/background tokens where one accent color
  cannot safely serve as both text and a filled surface.
- [x] Add repeatable contrast checks for the approved color pairs.

## 3. Make quote-form updates accessible

- [x] Announce step changes and submission success/error states to assistive
  technology, or move focus to the updated step heading where appropriate.
- [x] Keep errors clear, actionable, and associated with the relevant form
  context.
- [x] Verify keyboard-only operation and screen-reader semantics in the browser
  accessibility tree.

## 4. Reduce friction in the quote journey

- [x] Test a flow that asks about the project before requesting personal
  contact details.
- [x] Review the nine current fields; retain only useful questions, reveal
  optional details progressively, and label optional fields clearly.
- [x] Preserve product and solution-finder prefilled context.
- [ ] Run a qualitative task test with prospective customers before claiming
  improved completion:
  - Give each participant the same realistic, non-sensitive project scenario
    for the relevant division; do not coach them through the form.
  - Ask them to reach the contact step, then stop before entering personal
    details or submitting a real request.
  - Record task completion, time to reach contact, backtracking, understanding
    of optional fields, and points of confusion without names or contact data.
  - Use a small sample to find usability issues only; do not treat it as
    statistical evidence of a conversion lift.

## 5. Verify public-facing promises

- [x] Confirm the response SLA is within one business day and align the public
  quote and account copy.
- [ ] Review the portfolio's strike-off approval timing and flask insulation
  figures against the supporting records the user will provide, including the
  flask test conditions and condensation observations.
- [ ] Keep, qualify, or remove each claim according to evidence; do not imply
  guarantees that the team cannot consistently meet.

## 6. Measure outcomes without collecting personal details

- [x] Add privacy-safe events for quote starts, step completion, successful
  submissions, solution-finder completion, and WhatsApp handoff clicks.
- [x] Ensure event payloads contain no names, phone numbers, emails, free-text
  briefs, or other personal information.
- [ ] Confirm the deployed Vercel plan supports custom events and they appear
  in the dashboard, then use the baseline to evaluate future UX changes.

## Validation for implementation items

- [x] Run the production build and `git diff --check`.
- [x] Verify key flows at mobile and desktop widths and in both color themes.
