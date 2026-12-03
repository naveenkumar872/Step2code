/**
 * Business details used on the Privacy Policy, Terms of Use and Refund Policy pages.
 * ⚠ Fill in every value marked TODO before you take real payments,
 * and have the final text checked by a lawyer or CA. These pages are a starting draft, not legal advice.
 */
export const LEGAL = {
  /** Your registered business or your own full name if you are a sole proprietor. TODO */
  businessName: 'Step2Code (TODO: your registered business name)',
  /** The brand students see. */
  brand: 'Step2Code',
  /** Public website address. TODO */
  website: 'https://step2code.in (TODO)',
  /** Email for support, refunds and privacy requests. TODO */
  contactEmail: 'support@step2code.in (TODO)',
  /** The person who answers privacy complaints (Grievance Officer, required in India). TODO */
  grievanceOfficer: 'TODO: full name',
  grievanceEmail: 'grievance@step2code.in (TODO)',
  /** City and state for the address and for court jurisdiction. TODO */
  city: 'TODO: City, State',
  /** Full postal address shown on the Contact page (Razorpay checks it). TODO */
  address: 'TODO: door no., street, area, City, State, PIN',
  /** Support phone or WhatsApp number shown on the Contact page (Razorpay checks it). TODO */
  phone: '+91 TODO',
  /** When you answer messages. */
  supportHours: 'Monday to Saturday, 10 am to 6 pm IST',
  /** Date these policies take effect. Change it every time you change the text. */
  effectiveDate: '3 December 2026',
  /** How long one paid plan lasts. Keep in step with PLAN_MONTHS on the server. */
  planMonths: 3,
  /** Days a student has to ask for a refund after paying. */
  refundDays: 7,
  /** Days to process an approved refund. */
  refundProcessDays: 7,
} as const;
