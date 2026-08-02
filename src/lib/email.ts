import { SITE } from "@/lib/constants";

/**
 * Transactional email via Resend's REST API. Configure RESEND_API_KEY and
 * RESEND_FROM_EMAIL; without them, sendEmail logs the message and resolves
 * successfully so the calling flow (leads, listing submission) never breaks.
 */

const apiKey = process.env.RESEND_API_KEY;
const fromEmail = process.env.RESEND_FROM_EMAIL || `${SITE.name} <onboarding@resend.dev>`;

export const isEmailConfigured = Boolean(apiKey);

export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: SendEmailInput): Promise<boolean> {
  if (!isEmailConfigured) {
    console.info("[demo] email not sent (RESEND_API_KEY not configured)", { to, subject });
    return true;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from: fromEmail, to, subject, html }),
    });

    if (!res.ok) {
      console.error("Resend send failed", res.status, await res.text());
      return false;
    }
    return true;
  } catch (err) {
    console.error("Resend send threw", err);
    return false;
  }
}

function wrap(bodyHtml: string): string {
  return `
    <div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;color:#1a1a2e">
      <h2 style="color:#e0117f;margin-bottom:4px">${SITE.name}</h2>
      ${bodyHtml}
      <p style="margin-top:24px;font-size:12px;color:#888">
        You're receiving this because of activity on ${SITE.name}.
      </p>
    </div>
  `;
}

export function leadNotificationEmail(params: {
  ownerName: string;
  propertyTitle: string;
  leadName: string;
  leadPhone: string;
  leadEmail?: string;
  message?: string;
}): { subject: string; html: string } {
  const { ownerName, propertyTitle, leadName, leadPhone, leadEmail, message } = params;
  return {
    subject: `New enquiry for "${propertyTitle}"`,
    html: wrap(`
      <p>Hi ${ownerName},</p>
      <p><strong>${leadName}</strong> is interested in your listing <strong>${propertyTitle}</strong>.</p>
      <ul style="line-height:1.8">
        <li>Phone: ${leadPhone}</li>
        ${leadEmail ? `<li>Email: ${leadEmail}</li>` : ""}
        ${message ? `<li>Message: ${message}</li>` : ""}
      </ul>
      <p>Reply to them directly to take this forward.</p>
    `),
  };
}

export function listingSubmittedEmail(params: {
  ownerName: string;
  propertyTitle: string;
}): { subject: string; html: string } {
  const { ownerName, propertyTitle } = params;
  return {
    subject: `We've received your listing "${propertyTitle}"`,
    html: wrap(`
      <p>Hi ${ownerName},</p>
      <p>Thanks for posting <strong>${propertyTitle}</strong> on ${SITE.name}. Our team is
      reviewing the details and photos — this usually takes under 24 hours.</p>
      <p>You'll get another email the moment it goes live.</p>
    `),
  };
}
