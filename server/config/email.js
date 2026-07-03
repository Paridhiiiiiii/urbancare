const { Resend } = require('resend');

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

// ─── Email Templates ───────────────────────────────────────────────

const statusColors = {
  'Open': '#EF4444',
  'In Progress': '#F59E0B',
  'Resolved': '#10B981',
};

const baseTemplate = (content) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
</head>
<body style="margin:0;padding:0;background:#0A0F1E;font-family:'Inter',Arial,sans-serif;">
  <div style="max-width:600px;margin:0 auto;padding:40px 20px;">
    
    <!-- Header -->
    <div style="text-align:center;margin-bottom:32px;">
      <h1 style="color:#6366F1;font-size:28px;font-weight:700;margin:0;letter-spacing:-0.5px;">
        🏢 UrbanCare
      </h1>
      <p style="color:#64748B;font-size:13px;margin:4px 0 0;">Society Maintenance Platform</p>
    </div>

    <!-- Card -->
    <div style="background:#111827;border-radius:16px;padding:32px;border:1px solid rgba(99,102,241,0.2);">
      ${content}
    </div>

    <!-- Footer -->
    <div style="text-align:center;margin-top:24px;">
      <p style="color:#374151;font-size:12px;">
        © 2026 UrbanCare · You're receiving this because you're registered with your society.
      </p>
    </div>
  </div>
</body>
</html>`;

// Template: Complaint Status Changed
const statusUpdateTemplate = ({ residentName, complaintId, category, oldStatus, newStatus, note }) => {
  const color = statusColors[newStatus] || '#6366F1';
  return baseTemplate(`
    <h2 style="color:#F1F5F9;font-size:20px;margin:0 0 8px;">Complaint Status Updated</h2>
    <p style="color:#64748B;margin:0 0 24px;font-size:14px;">Hi ${residentName}, here's what changed.</p>

    <div style="background:#0A0F1E;border-radius:10px;padding:20px;margin-bottom:20px;">
      <p style="color:#64748B;font-size:12px;text-transform:uppercase;letter-spacing:1px;margin:0 0 4px;">Complaint #</p>
      <p style="color:#6366F1;font-size:16px;font-weight:600;margin:0;">${complaintId}</p>
      <p style="color:#94A3B8;font-size:14px;margin:8px 0 0;">Category: <strong>${category}</strong></p>
    </div>

    <div style="display:flex;gap:12px;margin-bottom:20px;">
      <div style="flex:1;background:#0A0F1E;border-radius:8px;padding:16px;text-align:center;">
        <p style="color:#64748B;font-size:11px;margin:0 0 4px;">FROM</p>
        <span style="color:#64748B;font-weight:600;font-size:14px;">${oldStatus}</span>
      </div>
      <div style="display:flex;align-items:center;color:#6366F1;font-size:20px;">→</div>
      <div style="flex:1;background:#0A0F1E;border-radius:8px;padding:16px;text-align:center;border:1px solid ${color}44;">
        <p style="color:#64748B;font-size:11px;margin:0 0 4px;">TO</p>
        <span style="color:${color};font-weight:700;font-size:14px;">${newStatus}</span>
      </div>
    </div>

    ${note ? `
    <div style="background:rgba(99,102,241,0.1);border-left:3px solid #6366F1;border-radius:0 8px 8px 0;padding:14px 16px;">
      <p style="color:#64748B;font-size:11px;margin:0 0 4px;">ADMIN NOTE</p>
      <p style="color:#F1F5F9;font-size:14px;margin:0;">${note}</p>
    </div>` : ''}
  `);
};

// Template: Important Notice
const importantNoticeTemplate = ({ title, body, postedBy }) => baseTemplate(`
  <div style="display:flex;align-items:center;gap:10px;margin-bottom:20px;">
    <span style="background:#F59E0B22;color:#F59E0B;padding:6px 12px;border-radius:20px;font-size:12px;font-weight:600;">
      📌 IMPORTANT NOTICE
    </span>
  </div>
  <h2 style="color:#F1F5F9;font-size:22px;margin:0 0 16px;">${title}</h2>
  <p style="color:#94A3B8;font-size:15px;line-height:1.7;margin:0 0 24px;">${body}</p>
  <p style="color:#374151;font-size:13px;margin:0;">Posted by <strong style="color:#64748B;">${postedBy}</strong></p>
`);

// Template: Recurring Issue Alert (for admin)
const recurringAlertTemplate = ({ flatNumber, category, count, threshold }) => baseTemplate(`
  <div style="margin-bottom:20px;">
    <span style="background:#EF444422;color:#EF4444;padding:6px 12px;border-radius:20px;font-size:12px;font-weight:600;">
      🔁 RECURRING ISSUE ALERT
    </span>
  </div>
  <h2 style="color:#F1F5F9;font-size:20px;margin:0 0 8px;">Systemic Problem Detected</h2>
  <p style="color:#64748B;margin:0 0 24px;font-size:14px;">A flat has crossed the recurring complaint threshold.</p>
  <div style="background:#0A0F1E;border-radius:10px;padding:20px;">
    <p style="color:#94A3B8;margin:0 0 8px;"><strong style="color:#F1F5F9;">Flat:</strong> ${flatNumber}</p>
    <p style="color:#94A3B8;margin:0 0 8px;"><strong style="color:#F1F5F9;">Category:</strong> ${category}</p>
    <p style="color:#94A3B8;margin:0;"><strong style="color:#EF4444;">${count} complaints</strong> in the last 30 days (threshold: ${threshold})</p>
  </div>
`);

// ─── Send Functions ────────────────────────────────────────────────

const sendStatusUpdateEmail = async ({ to, ...data }) => {
  try {
    if (!resend) return console.log('Email skipped: no RESEND_API_KEY');
    await resend.emails.send({
      from: process.env.FROM_EMAIL,
      to,
      subject: `🔧 Your complaint is now "${data.newStatus}" — UrbanCare`,
      html: statusUpdateTemplate(data),
    });
  } catch (err) {
    console.error('Email send error (status):', err.message);
  }
};

const sendImportantNoticeEmail = async ({ to, ...data }) => {
  try {
    if (!resend) return console.log('Email skipped: no RESEND_API_KEY');
    await resend.emails.send({
      from: process.env.FROM_EMAIL,
      to,
      subject: `📌 Important Notice: ${data.title} — UrbanCare`,
      html: importantNoticeTemplate(data),
    });
  } catch (err) {
    console.error('Email send error (notice):', err.message);
  }
};

const sendRecurringAlertEmail = async ({ to, ...data }) => {
  try {
      if (!resend) return console.log('Email skipped: no RESEND_API_KEY');
      await resend.emails.send({
      from: process.env.FROM_EMAIL,
      to,
      subject: `🔁 Recurring Issue Alert: Flat ${data.flatNumber} — UrbanCare`,
      html: recurringAlertTemplate(data),
    });
  } catch (err) {
    console.error('Email send error (recurring):', err.message);
  }
};

module.exports = {
  sendStatusUpdateEmail,
  sendImportantNoticeEmail,
  sendRecurringAlertEmail,
};
