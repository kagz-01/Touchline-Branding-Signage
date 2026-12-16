import { track } from '@vercel/analytics';

type QuoteDivision = 'branding' | 'signage';
type FinderDivision = QuoteDivision | 'both';

type HciAnalyticsEvent =
  | { name: 'quote_started'; division: QuoteDivision }
  | { name: 'quote_step_completed'; division: QuoteDivision; step: 1 | 2 | 3 }
  | { name: 'quote_submitted'; division: QuoteDivision }
  | { name: 'solution_finder_completed'; division: FinderDivision }
  | { name: 'whatsapp_handoff_click' }
  | { name: 'merchandise_planner_quote_started' }
  | { name: 'merchandise_planner_quote_submitted' }
  | { name: 'tender_checklist_quote_started' }
  | { name: 'tender_checklist_quote_submitted' }
  | { name: 'branding_climate_quote_started' }
  | { name: 'branding_climate_quote_submitted' }
  | { name: 'branding_method_quote_started' }
  | { name: 'branding_method_quote_submitted' }
  | { name: 'apparel_specification_quote_started' }
  | { name: 'apparel_specification_quote_submitted' }
  | { name: 'branding_color_preview_quote_started' }
  | { name: 'branding_color_preview_quote_submitted' }
  | { name: 'branding_delivery_quote_started' }
  | { name: 'branding_delivery_quote_submitted' };

export function trackHciEvent(event: HciAnalyticsEvent): void {
  switch (event.name) {
    case 'quote_started':
    case 'quote_submitted':
    case 'solution_finder_completed':
      track(event.name, { division: event.division });
      return;
    case 'quote_step_completed':
      track(event.name, { division: event.division, step: event.step });
      return;
    case 'whatsapp_handoff_click':
      track(event.name);
      return;
    case 'merchandise_planner_quote_started':
    case 'merchandise_planner_quote_submitted':
    case 'tender_checklist_quote_started':
    case 'tender_checklist_quote_submitted':
    case 'branding_climate_quote_started':
    case 'branding_climate_quote_submitted':
    case 'branding_method_quote_started':
    case 'branding_method_quote_submitted':
    case 'apparel_specification_quote_started':
    case 'apparel_specification_quote_submitted':
    case 'branding_color_preview_quote_started':
    case 'branding_color_preview_quote_submitted':
    case 'branding_delivery_quote_started':
    case 'branding_delivery_quote_submitted':
      track(event.name);
  }
}
