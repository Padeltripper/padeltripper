import { mailKey } from './staging';
import { createClient } from '@supabase/supabase-js';
import { ALL_EVENTS } from '../data/events';

export interface BookingEnv {
  NEXT_PUBLIC_SUPABASE_URL?: string;
  NEXT_PUBLIC_SUPABASE_ANON_KEY?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  RESEND_API_KEY?: string;
  CONTACT_EMAIL_TO?: string;
  RESEND_FROM_EMAIL?: string;
}

interface ParticipantInput {
  full_name?: string;
  email?: string;
  padel_level?: string;
  trip_goals?: string;
  special_requirements?: string;
  equipment_rental?: boolean;
}

interface BookingPayload {
  event_id?: number;
  event_name?: string;
  full_name?: string;
  email?: string;
  phone?: string;
  num_participants?: number;
  accommodation_type?: string;
  dietary_requirements?: string;
  referral_code?: string;
  special_requests?: string;
  accepted_privacy_terms?: boolean;
  confirmed_participant_consent?: boolean;
  participants?: ParticipantInput[];
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  gclid?: string;
  // Optional legacy enquiry shape to avoid breaking existing non-booking form.
  name?: string;
  event?: string;
  message?: string;
}

interface NormalizedParticipant {
  full_name: string;
  email: string;
  padel_level: string;
  trip_goals: string;
  special_requirements: string;
  equipment_rental: boolean;
}

interface NormalizedBooking {
  event_id: number;
  event_name?: string;
  full_name: string;
  email: string;
  phone: string;
  num_participants: number;
  accommodation_type: string;
  dietary_requirements: string;
  referral_code: string;
  special_requests: string;
  accepted_privacy_terms: boolean;
  confirmed_participant_consent: boolean;
  participants: NormalizedParticipant[];
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
  gclid: string;
}

type PaymentEmailFlow = 'deposit' | 'full_payment';
const opsEmail = 'hello@padeltripper.com';

export const corsHeaders: Record<string, string> = {
  'Cache-Control': 'no-store',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

const resendApiUrl = 'https://api.resend.com/emails';
const fallbackFromEmail = 'Padel Tripper <[email protected]>';

function jsonResponse(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: corsHeaders });
}

function normalizeString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function isValidEmail(value: string): boolean {
  return value.length <= 254 && !/[<>,;\s\x00-\x1f]/.test(value) && /^[^@]+@[^@]+\.[^@.]{2,}$/.test(value);
}

function normalizePhone(value: string): string {
  const trimmed = normalizeString(value);
  if (!trimmed) return '';

  const startsWithPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/[^\d]/g, '');
  if (!digits) return '';

  return startsWithPlus ? `+${digits}` : digits;
}

function isValidInternationalPhone(value: string): boolean {
  const normalized = normalizePhone(value);
  if (!normalized.startsWith('+')) return false;

  const digits = normalized.slice(1);
  return digits.length >= 8 && digits.length <= 15;
}

function normalizeParticipants(raw: ParticipantInput[] = []): NormalizedParticipant[] {
  return raw.map(participant => ({
    full_name: normalizeString(participant.full_name),
    email: normalizeString(participant.email),
    padel_level: normalizeString(participant.padel_level),
    trip_goals: normalizeString(participant.trip_goals),
    special_requirements: normalizeString(participant.special_requirements),
    equipment_rental: Boolean(participant.equipment_rental),
  }));
}

function normalizeBookingPayload(raw: BookingPayload): { booking?: NormalizedBooking; error?: string } {
  const event_id = Number(raw.event_id);
  const full_name = normalizeString(raw.full_name);
  const email = normalizeString(raw.email);
  const phone = normalizePhone(normalizeString(raw.phone));
  if (raw.accepted_privacy_terms !== true) return { error: 'Please accept the privacy terms.' };
  if (Array.isArray(raw.participants) && (raw.participants.length > 16 ||
      raw.participants.some(person => !person || typeof person !== 'object'))) {
    return { error: 'Invalid participants.' };
  }
  const participants = Array.isArray(raw.participants) ? normalizeParticipants(raw.participants) : [];
  const num_participants = Number(raw.num_participants);

  if (!Number.isSafeInteger(event_id) || !ALL_EVENTS.some(event => event.id === event_id)) {
    return { error: 'event_id is required.' };
  }
  if (!full_name) {
    return { error: 'full_name is required.' };
  }
  if (!email) {
    return { error: 'email is required.' };
  }
  if (!isValidEmail(email)) {
    return { error: 'Please enter a valid email address.' };
  }
  if (!phone) {
    return { error: 'phone is required.' };
  }
  if (!isValidInternationalPhone(phone)) {
    return { error: 'Please enter a valid phone number with country code.' };
  }
  if (!Number.isSafeInteger(num_participants) || num_participants <= 0 || num_participants > 16 || participants.length > num_participants) {
    return { error: 'num_participants is required.' };
  }

  const normalizedParticipants =
    participants.length > 0
      ? participants
      : [
          {
            full_name,
            email,
            padel_level: '',
            trip_goals: '',
            special_requirements: '',
            equipment_rental: false,
          },
        ];

  return {
    booking: {
      event_id,
      event_name: normalizeString(raw.event_name) || undefined,
      full_name,
      email,
      phone,
      num_participants,
      accommodation_type: normalizeString(raw.accommodation_type),
      dietary_requirements: normalizeString(raw.dietary_requirements),
      referral_code: normalizeString(raw.referral_code).toUpperCase(),
      special_requests: normalizeString(raw.special_requests),
      accepted_privacy_terms: raw.accepted_privacy_terms === true,
      confirmed_participant_consent: raw.confirmed_participant_consent === true,
      participants: normalizedParticipants,
      utm_source: normalizeString(raw.utm_source),
      utm_medium: normalizeString(raw.utm_medium),
      utm_campaign: normalizeString(raw.utm_campaign),
      utm_content: normalizeString(raw.utm_content),
      utm_term: normalizeString(raw.utm_term),
      gclid: normalizeString(raw.gclid),
    },
  };
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function buildAdminHtml(quotationId: number, booking: NormalizedBooking): string {
  const eventLabel = booking.event_name || `Event #${booking.event_id}`;

  return `
<div style="font-family:sans-serif;max-width:620px;margin:0 auto;">
  <div style="background:#111;padding:24px 32px;">
    <h1 style="color:#fff;font-size:18px;margin:0;font-weight:700;">New Quotation Request - Padel Tripper</h1>
  </div>
  <div style="padding:32px;background:#fff;border:1px solid #eee;">
    <h2 style="color:#c0392b;font-size:12px;text-transform:uppercase;letter-spacing:2px;margin-bottom:16px;">Quotation Summary</h2>
    <table style="width:100%;border-collapse:collapse;margin-bottom:28px;">
      <tr><td style="padding:5px 0;color:#888;width:40%;">Reference</td><td style="padding:5px 0;font-weight:700;">#${quotationId}</td></tr>
      <tr><td style="padding:5px 0;color:#888;">Event</td><td style="padding:5px 0;">${escapeHtml(eventLabel)}</td></tr>
      <tr><td style="padding:5px 0;color:#888;">Lead Booker</td><td style="padding:5px 0;">${escapeHtml(booking.full_name)}</td></tr>
      <tr><td style="padding:5px 0;color:#888;">Email</td><td style="padding:5px 0;">${escapeHtml(booking.email)}</td></tr>
      <tr><td style="padding:5px 0;color:#888;">Phone</td><td style="padding:5px 0;">${escapeHtml(booking.phone)}</td></tr>
      <tr><td style="padding:5px 0;color:#888;">Participants</td><td style="padding:5px 0;">${booking.num_participants}</td></tr>
      <tr><td style="padding:5px 0;color:#888;">Referral Code</td><td style="padding:5px 0;">${escapeHtml(booking.referral_code || '—')}</td></tr>
      <tr><td style="padding:5px 0;color:#888;">Other Information</td><td style="padding:5px 0;">${escapeHtml(booking.special_requests || '—')}</td></tr>
    </table>
  </div>
</div>`;
}

function buildCustomerHtml(booking: NormalizedBooking, paymentFlow: PaymentEmailFlow): string {
  const firstName = booking.full_name.split(' ')[0] || booking.full_name;
  const eventLabel = booking.event_name || `Event #${booking.event_id}`;
  const paymentParagraph =
    paymentFlow === 'deposit'
      ? 'Once availability is confirmed, we will send your booking details and deposit payment instructions.'
      : 'Once availability is confirmed, we will send your booking details and full payment instructions.';

  return `
<div style="font-family:Arial,Helvetica,sans-serif;background:#ffffff;">
  <div style="max-width:620px;margin:0 auto;border:1px solid #efefef;">
    <div style="background:#111111;padding:22px 28px;border-bottom:4px solid #d64242;">
      <img src="https://padeltripper.com/images/logos/logo-landscape.png" alt="Padel Tripper" width="190" style="display:block;max-width:100%;height:auto;" />
    </div>

    <div style="padding:28px;color:#4e535b;font-size:16px;line-height:1.6;">
      <p style="color:#d64242;font-size:12px;font-weight:bold;letter-spacing:1.5px;">ENQUIRY RECEIVED</p>

      <h2 style="font-size:28px;color:#111111;margin:0 0 16px;">Thanks, ${escapeHtml(firstName)}!</h2>

      <p>Thanks for getting in touch! We're delighted you're interested in joining us for a padel holiday in sunny Alicante.</p>

      <div style="background:#f7f7f7;border:1px solid #e9e9e9;border-radius:10px;padding:18px;margin:22px 0;">
        <h3 style="color:#111111;margin:0 0 12px;">Your holiday enquiry</h3>
        <p style="margin:4px 0;"><strong>Holiday:</strong> ${escapeHtml(eventLabel)}</p>
        <p style="margin:4px 0;"><strong>Number of players:</strong> ${booking.num_participants}</p>
      </div>

      <h3 style="color:#111111;">What's included in our standard holiday?</h3>

      <ul style="padding-left:22px;line-height:1.8;">
        <li>Three nights at the four-star Hotel Alicante Golf, including breakfast</li>
        <li>Six hours of professional padel coaching</li>
        <li>Six hours of organised social padel</li>
        <li>Welcome drinks and gifts</li>
        <li>Hosted group dinner</li>
        <li>Social activities and personal hosting throughout your stay</li>
      </ul>

      <img src="https://padeltripper.com/images/tournament-oct-24.jpg" alt="Padel Tripper group in Alicante" width="564" style="display:block;width:100%;max-width:564px;height:auto;border-radius:10px;margin:24px 0;" />

      <h3 style="color:#111111;">What happens next?</h3>

      <p>${paymentParagraph}</p>

      <div style="border-left:4px solid #d64242;background:#f7f7f7;padding:16px;margin:20px 0;">
        <strong style="color:#111111;">Book with confidence</strong>
        <p style="margin:8px 0 0;">Your holiday payments are financially protected through Protected Trust Services (PTS).</p>
      </div>

      <p><strong>Please wait until we've confirmed your booking before purchasing your flights.</strong></p>

      <p>If you have any questions in the meantime, simply reply to this email or contact me directly on WhatsApp.</p>

      <p style="margin:24px 0;">
        <a href="https://wa.me/447939870682" style="background:#111111;color:#ffffff;padding:12px 20px;border-radius:6px;text-decoration:none;display:inline-block;font-weight:bold;">Contact Ollie on WhatsApp</a>
      </p>

      <p>Looking forward to welcoming you to Alicante!</p>

      <img src="https://padeltripper.com/images/ollie.jpg" alt="Ollie from Padel Tripper" width="60" height="60" style="border-radius:50%;object-fit:cover;" />

      <p style="margin:8px 0 0;color:#111111;"><strong>Ollie</strong><br>Founder | Padel Tripper</p>

      <p style="font-size:14px;">
        WhatsApp: +44 7939 870682<br>
        <a href="https://padeltripper.com" style="color:#d64242;">www.padeltripper.com</a>
      </p>
    </div>

    <div style="background:#111111;padding:16px 28px;">
      <p style="margin:0;color:#ffffff;font-size:12px;">Padel Tripper · Alicante, Spain</p>
    </div>
  </div>
</div>`;
}

function getPaymentEmailFlow(startDateRaw: string | null | undefined, eventId: number): PaymentEmailFlow {
  const fallbackStartDate = ALL_EVENTS.find(event => event.id === eventId)?.startDate || null;
  const effectiveStartDate = startDateRaw || fallbackStartDate;
  if (!effectiveStartDate) return 'full_payment';

  const eventDate = new Date(`${effectiveStartDate}T00:00:00Z`);
  if (Number.isNaN(eventDate.getTime())) return 'full_payment';

  const now = new Date();
  const daysUntilEvent = Math.floor((eventDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  return daysUntilEvent > 93 ? 'deposit' : 'full_payment';
}

function isMissingColumnError(error: { code?: string; message?: string } | null | undefined): boolean {
  const message = error?.message?.toLowerCase() || '';
  return error?.code === 'PGRST204' || message.includes('could not find') || message.includes('schema cache');
}

function buildFallbackSpecialRequests(booking: NormalizedBooking): string {
  const details = [
    booking.special_requests,
    `Phone: ${booking.phone}`,
    booking.referral_code ? `Referral code: ${booking.referral_code}` : '',
    booking.utm_source ? `UTM source: ${booking.utm_source}` : '',
    booking.utm_medium ? `UTM medium: ${booking.utm_medium}` : '',
    booking.utm_campaign ? `UTM campaign: ${booking.utm_campaign}` : '',
    booking.utm_content ? `UTM content: ${booking.utm_content}` : '',
    booking.utm_term ? `UTM term: ${booking.utm_term}` : '',
    booking.gclid ? `GCLID: ${booking.gclid}` : '',
  ].filter(Boolean);

  return details.join('\n');
}

function csvEscape(value: string | number | boolean | undefined): string {
  const text = String(value ?? '');
  const stringValue = /^\s*[=+@-]/.test(text) ? "'" + text : text;
  return `"${stringValue.replaceAll('"', '""')}"`;
}

function buildBookingBackupCsv(booking: NormalizedBooking, reason: string): string {
  const headers = [
    'created_at',
    'backup_reason',
    'event_id',
    'event_name',
    'full_name',
    'email',
    'phone',
    'num_participants',
    'accommodation_type',
    'dietary_requirements',
    'referral_code',
    'special_requests',
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_content',
    'utm_term',
    'gclid',
  ];
  const row = [
    new Date().toISOString(),
    reason,
    booking.event_id,
    booking.event_name || '',
    booking.full_name,
    booking.email,
    booking.phone,
    booking.num_participants,
    booking.accommodation_type,
    booking.dietary_requirements,
    booking.referral_code,
    booking.special_requests,
    booking.utm_source,
    booking.utm_medium,
    booking.utm_campaign,
    booking.utm_content,
    booking.utm_term,
    booking.gclid,
  ];

  return `${headers.map(csvEscape).join(',')}\n${row.map(csvEscape).join(',')}`;
}

function buildBackupHtml(booking: NormalizedBooking, reason: string, backupCsv: string): string {
  const eventLabel = booking.event_name || `Event #${booking.event_id}`;

  return `
<div style="font-family:sans-serif;max-width:720px;margin:0 auto;">
  <div style="background:#7f1d1d;color:#fff;padding:22px 28px;">
    <h1 style="font-size:18px;margin:0;font-weight:800;">Emergency Booking Backup</h1>
    <p style="margin:8px 0 0;font-size:13px;opacity:.88;">Supabase/database storage failed, but this lead was captured by email.</p>
  </div>
  <div style="padding:28px;background:#fff;border:1px solid #eee;">
    <h2 style="color:#c0392b;font-size:12px;text-transform:uppercase;letter-spacing:2px;margin:0 0 14px;">Lead Details</h2>
    <table style="width:100%;border-collapse:collapse;margin-bottom:24px;">
      <tr><td style="padding:5px 0;color:#888;width:34%;">Reason</td><td style="padding:5px 0;font-weight:700;">${escapeHtml(reason)}</td></tr>
      <tr><td style="padding:5px 0;color:#888;">Event</td><td style="padding:5px 0;">${escapeHtml(eventLabel)}</td></tr>
      <tr><td style="padding:5px 0;color:#888;">Lead Booker</td><td style="padding:5px 0;">${escapeHtml(booking.full_name)}</td></tr>
      <tr><td style="padding:5px 0;color:#888;">Email</td><td style="padding:5px 0;">${escapeHtml(booking.email)}</td></tr>
      <tr><td style="padding:5px 0;color:#888;">Phone</td><td style="padding:5px 0;">${escapeHtml(booking.phone)}</td></tr>
      <tr><td style="padding:5px 0;color:#888;">Participants</td><td style="padding:5px 0;">${booking.num_participants}</td></tr>
      <tr><td style="padding:5px 0;color:#888;">Referral Code</td><td style="padding:5px 0;">${escapeHtml(booking.referral_code || '—')}</td></tr>
      <tr><td style="padding:5px 0;color:#888;">Other Information</td><td style="padding:5px 0;">${escapeHtml(booking.special_requests || '—')}</td></tr>
    </table>
    <p style="margin:0 0 8px;color:#222;font-size:13px;font-weight:700;">CSV backup for Excel / Google Sheets</p>
    <pre style="white-space:pre-wrap;background:#f7f7f7;border:1px solid #e7e7e7;border-radius:8px;padding:14px;font-size:12px;line-height:1.45;color:#333;">${escapeHtml(backupCsv)}</pre>
  </div>
</div>`;
}

async function sendResendEmail(
  resendApiKey: string,
  fromEmail: string,
  payload: {
    to: string;
    subject: string;
    html?: string;
    text?: string;
    cc?: string;
    reply_to?: string;
  },
): Promise<void> {
  // Non-secret staging placeholder. Never contact the provider in this mode.
  if (resendApiKey === 'PT_STAGING_NO_MAIL') return;
  const response = await fetch(resendApiUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromEmail,
      ...payload,
      subject: payload.subject.replace(/[\r\n]+/g, ' ').slice(0, 240),
    }),
  });

  if (!response.ok) {
    const responseText = await response.text();
    throw new Error(`Resend error (${response.status}): ${responseText}`);
  }
}

async function sendBookingBackupEmail(
  resendApiKey: string,
  fromEmail: string,
  booking: NormalizedBooking,
  reason: string,
): Promise<void> {
  const eventLabel = booking.event_name || `Event #${booking.event_id}`;
  if (resendApiKey === 'PT_STAGING_NO_MAIL') throw new Error('Staging storage failed. Backup mail disabled.');
  const backupCsv = buildBookingBackupCsv(booking, reason);

  await sendResendEmail(resendApiKey, fromEmail, {
    to: opsEmail,
    reply_to: booking.email,
    subject: `URGENT backup lead - ${eventLabel} - ${booking.full_name}`,
    html: buildBackupHtml(booking, reason, backupCsv),
    text: [
      'URGENT: Supabase/database storage failed, but this booking lead was captured by email.',
      '',
      `Reason: ${reason}`,
      `Event: ${eventLabel}`,
      `Name: ${booking.full_name}`,
      `Email: ${booking.email}`,
      `Phone: ${booking.phone}`,
      booking.referral_code ? `Referral code: ${booking.referral_code}` : '',
      `Participants: ${booking.num_participants}`,
      `Other Information: ${booking.special_requests || '(none)'}`,
      '',
      'CSV backup:',
      backupCsv,
    ].join('\n'),
  });
}

async function handleLegacyEnquiry(rawBody: BookingPayload, env: BookingEnv): Promise<Response | null> {
  const hasLegacyFields =
    typeof rawBody.name === 'string' ||
    typeof rawBody.message === 'string' ||
    typeof rawBody.event === 'string';

  if (!hasLegacyFields || rawBody.event_id !== undefined) {
    return null;
  }

  if (env.RESEND_API_KEY === 'PT_STAGING_NO_MAIL')
    return jsonResponse({ ok: false, error: 'Email-only enquiry disabled in staging.' }, 503);
  const name = normalizeString(rawBody.full_name || rawBody.name);
  const email = normalizeString(rawBody.email);
  const event = normalizeString(rawBody.event_name || rawBody.event || 'Enquiry');
  const message = normalizeString(rawBody.message);

  if (!name || !isValidEmail(email)) {
    return jsonResponse({ ok: false, error: 'Missing required fields.' }, 400);
  }

  if (!env.RESEND_API_KEY) {
    return jsonResponse({ ok: false, error: 'Server is missing email configuration.' }, 500);
  }

  const fromEmail = normalizeString(env.RESEND_FROM_EMAIL) || fallbackFromEmail;
  await sendResendEmail(env.RESEND_API_KEY, fromEmail, {
    to: opsEmail,
    reply_to: email,
    subject: `New enquiry - ${event} - ${name}`,
    text: [`Name: ${name}`, `Email: ${email}`, `Event: ${event}`, `Message: ${message || '(none)'}`].join('\n'),
  });

  return jsonResponse({ ok: true });
}

export async function handleBookingRequest(request: Request, env: BookingEnv): Promise<Response> {
  try {
    env = { ...env, RESEND_API_KEY: mailKey(env.NEXT_PUBLIC_SUPABASE_URL, env.RESEND_API_KEY) };
    let rawBody: BookingPayload;
    try {
      const origin = request.headers.get('origin');
      if (origin && origin !== new URL(request.url).origin) return jsonResponse({ ok: false }, 403);
      if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json')
        return jsonResponse({ ok: false }, 415);
      const reader = request.body?.getReader();
      if (!reader) return jsonResponse({ ok: false }, 400);
      const decoder = new TextDecoder();
      let size = 0;
      let text = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > 65536) {
          void reader.cancel();
          return jsonResponse({ ok: false, error: 'Submission too large.' }, 413);
        }
        text += decoder.decode(value, { stream: true });
      }
      rawBody = JSON.parse(text + decoder.decode());
      if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody))
        return jsonResponse({ ok: false }, 400);
    } catch {
      return jsonResponse({ ok: false, error: 'Invalid JSON body.' }, 400);
    }

    const legacyResponse = await handleLegacyEnquiry(rawBody, env);
    if (legacyResponse) {
      return legacyResponse;
    }

    const { booking, error } = normalizeBookingPayload(rawBody);
    if (!booking) {
      return jsonResponse({ ok: false, error: error || 'Invalid booking payload.' }, 400);
    }

    const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!env.RESEND_API_KEY) {
      return jsonResponse({ ok: false, error: 'Server is missing email configuration.' }, 500);
    }
    const fromEmail = normalizeString(env.RESEND_FROM_EMAIL) || fallbackFromEmail;

    if (!supabaseUrl || !supabaseKey) {
      const reason = 'Server is missing Supabase configuration.';
      console.error(reason);
      await sendBookingBackupEmail(env.RESEND_API_KEY, fromEmail, booking, reason);
      const customerHtml = buildCustomerHtml(booking, getPaymentEmailFlow(null, booking.event_id));
      const customerEmailResult = await Promise.allSettled([sendResendEmail(env.RESEND_API_KEY, fromEmail, {
        to: booking.email,
        cc: opsEmail,
        reply_to: opsEmail,
      subject: 'Thanks for your Padel Tripper enquiry! 🎾',
        html: customerHtml,
      })]);
      if (customerEmailResult[0]?.status === 'rejected') {
        console.error('Backup flow customer email failed:', customerEmailResult[0].reason);
      }
      return jsonResponse({ ok: true, backup_only: true });
    }

    const supabase = createClient(supabaseUrl, supabaseKey);
    let eventStartDate: string | null | undefined = null;
    let quotationId: number | null = null;

    try {
      const { data: eventRow, error: eventLookupError } = await supabase
        .from('events')
        .select('id,start_date')
        .eq('id', booking.event_id)
        .maybeSingle();

      if (eventLookupError) {
        console.warn('Event lookup failed. Continuing with local event data:', eventLookupError.message);
      }
      eventStartDate = eventRow?.start_date;

      const quotationPayload = {
        event_id: booking.event_id,
        full_name: booking.full_name,
        email: booking.email,
        phone: booking.phone,
        num_participants: booking.num_participants,
        accommodation_type: booking.accommodation_type,
        dietary_requirements: booking.dietary_requirements,
        referral_code: booking.referral_code || null,
        special_requests: booking.special_requests,
        status: 'SUBMITTED',
        payment_status: 'pending',
        utm_source: booking.utm_source || null,
        utm_medium: booking.utm_medium || null,
        utm_campaign: booking.utm_campaign || null,
        utm_content: booking.utm_content || null,
        utm_term: booking.utm_term || null,
        gclid: booking.gclid || null,
      };

      let { data: quotation, error: quotationError } = await supabase
        .from('quotations')
        .insert(quotationPayload)
        .select('id')
        .single();

      if (quotationError && isMissingColumnError(quotationError)) {
        console.warn('Quotation insert hit a schema mismatch. Retrying with compatibility payload:', quotationError.message);
        const fallbackQuotationPayload = {
          event_id: booking.event_id,
          full_name: booking.full_name,
          email: booking.email,
          num_participants: booking.num_participants,
          accommodation_type: booking.accommodation_type,
          dietary_requirements: booking.dietary_requirements,
          referral_code: booking.referral_code || null,
          special_requests: buildFallbackSpecialRequests(booking),
          status: 'SUBMITTED',
        };

        const fallbackResult = await supabase
          .from('quotations')
          .insert(fallbackQuotationPayload)
          .select('id')
          .single();

        quotation = fallbackResult.data;
        quotationError = fallbackResult.error;
      }

      if (quotationError || !quotation?.id) {
        throw new Error(`Quotation insert failed: ${quotationError?.message || 'No quotation id returned.'}`);
      }
      quotationId = quotation.id;

      const participantsPayload = booking.participants.map(participant => ({
        quotation_id: quotation.id,
        full_name: participant.full_name,
        email: participant.email,
        padel_level: participant.padel_level,
        trip_goals: participant.trip_goals,
        special_requirements: participant.special_requirements,
        equipment_rental: participant.equipment_rental,
      }));

      let { error: participantsError } = await supabase.from('participants').insert(participantsPayload);

      if (participantsError && isMissingColumnError(participantsError)) {
        console.warn('Participants insert hit a schema mismatch. Retrying with compatibility payload:', participantsError.message);
        const fallbackParticipantsPayload = booking.participants.map(participant => ({
          quotation_id: quotation.id,
          full_name: participant.full_name,
          email: participant.email,
        }));

        const fallbackParticipantsResult = await supabase.from('participants').insert(fallbackParticipantsPayload);
        participantsError = fallbackParticipantsResult.error;
      }

      if (participantsError) {
        throw new Error(`Participants insert failed: ${participantsError.message}`);
      }
    } catch (databaseError) {
      const reason = databaseError instanceof Error ? databaseError.message : 'Unknown Supabase/database error.';
      console.error('Booking database failed. Sending emergency backup email:', databaseError);
      await sendBookingBackupEmail(env.RESEND_API_KEY, fromEmail, booking, reason);
      const customerHtml = buildCustomerHtml(booking, getPaymentEmailFlow(eventStartDate, booking.event_id));
      const customerEmailResult = await Promise.allSettled([sendResendEmail(env.RESEND_API_KEY, fromEmail, {
        to: booking.email,
        cc: opsEmail,
        reply_to: opsEmail,
      subject: 'Thanks for your Padel Tripper enquiry! 🎾',
        html: customerHtml,
      })]);
      if (customerEmailResult[0]?.status === 'rejected') {
        console.error('Backup flow customer email failed:', customerEmailResult[0].reason);
      }
      return jsonResponse({ ok: true, backup_only: true });
    }

    if (quotationId === null) {
      throw new Error('No quotation id returned after database insert.');
    }

    const adminHtml = buildAdminHtml(quotationId, booking);
    const paymentEmailFlow = getPaymentEmailFlow(eventStartDate, booking.event_id);
    const customerHtml = buildCustomerHtml(booking, paymentEmailFlow);
    const eventLabel = booking.event_name || `Event #${booking.event_id}`;

    const emailResults = await Promise.allSettled([
      sendResendEmail(env.RESEND_API_KEY, fromEmail, {
        to: opsEmail,
        reply_to: booking.email,
        subject: `New quotation request - ${eventLabel} - ${booking.full_name} (x${booking.num_participants})`,
        html: adminHtml,
      }),
      sendResendEmail(env.RESEND_API_KEY, fromEmail, {
        to: booking.email,
        cc: opsEmail,
        reply_to: opsEmail,
        subject: 'Thanks for your Padel Tripper enquiry! 🎾',
        html: customerHtml,
      }),
    ]);
    const [adminEmailResult, customerEmailResult] = emailResults;
    if (adminEmailResult.status === 'rejected') {
      console.error('Booking email to admin failed:', adminEmailResult.reason);
    }
    if (customerEmailResult.status === 'rejected') {
      console.error('Booking email to customer failed:', customerEmailResult.reason);
    }

    return jsonResponse({ ok: true, quotation_id: quotationId });
  } catch (error) {
    console.error('Booking API error:', error);
    const message = error instanceof Error ? error.message : '';
    if (message.includes('violates foreign key constraint')) {
      return jsonResponse({ ok: false, error: 'Invalid event_id. Selected event does not exist.' }, 400);
    }
    return jsonResponse(
      { ok: false, error: 'Something went wrong. Please try again or contact us directly.' },
      500,
    );
  }
}
