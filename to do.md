let continue till al the to do are done then

# Touchline HCI Improvements

Work through this list in order. Check an item only after its acceptance
criteria are verified. Research-backed hypotheses are not treated as proven
conversion improvements until tested with users.

## 1. Fix the measured gold-button contrast failures

- [X] Replace low-contrast white text on Branding gold buttons with a
  contrast-safe foreground. Cover the product quote action, active division
  filters, and quote-form division selector.
- [X] Verify normal text meets WCAG AA contrast in both light and dark themes;
  confirm Signage and Awards button treatments remain unchanged.

## 2. Audit the complete color system

- [X] Check accent-colored text, links, focus indicators, badges, selected and
  disabled states across Hub, Branding, and Signage in both themes.
- [X] Establish semantic foreground/background tokens where one accent color
  cannot safely serve as both text and a filled surface.
- [X] Add repeatable contrast checks for the approved color pairs.

## 3. Make quote-form updates accessible

- [X] Announce step changes and submission success/error states to assistive
  technology, or move focus to the updated step heading where appropriate.
- [X] Keep errors clear, actionable, and associated with the relevant form
  context.
- [X] Verify keyboard-only operation and screen-reader semantics in the browser
  accessibility tree.

## 4. Reduce friction in the quote journey

- [X] Test a flow that asks about the project before requesting personal
  contact details.
- [X] Review the nine current fields; retain only useful questions, reveal
  optional details progressively, and label optional fields clearly.
- [X] Preserve product and solution-finder prefilled context.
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

- [X] Confirm the response SLA is within one business day and align the public
  quote and account copy.
- [X] Remove the unsupported fixed quotation turnaround and avoid implying
  every request requires a site visit or scheduled call.
- [X] Temporarily qualify strike-off timing and flask performance claims while
  supporting records are pending.
- [ ] Review the portfolio's strike-off approval timing and flask insulation
  figures against the supporting records the user will provide, including the
  flask test conditions and condensation observations.
- [ ] After review, retain only claims supported by evidence and avoid
  guarantees beyond test conditions or consistent operational performance.

## 6. Measure outcomes without collecting personal details

- [X] Add privacy-safe events for quote starts, step completion, successful
  submissions, solution-finder completion, and WhatsApp handoff clicks.
- [X] Ensure event payloads contain no names, phone numbers, emails, free-text
  briefs, or other personal information.
- [ ] After the planned Vercel Pro or Enterprise upgrade, confirm custom events
  appear in the dashboard and use the baseline to evaluate future UX changes.

## 7. Make customer request messaging reliable and accessible

- [X] Check the message-send response and keep the draft when sending fails.
- [X] Show announced success and actionable failure feedback; always restore
  the send control after a request.
- [X] Give the message field and send control accessible names.

## 8. Explain quote-request data use

- [X] State why contact details are requested and link the quote form to the
  privacy policy.
- [X] Confirm the 12-month enquiry-retention period covers TouchDesk and the
  website admin queue, and disclose both systems in the policy.

## Validation for implementation items

- [X] Run the production build and `git diff --check`.
- [X] Verify key flows at mobile and desktop widths and in both color themes.
