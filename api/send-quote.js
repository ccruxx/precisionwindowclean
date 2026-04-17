// Vercel Serverless Function — POST /api/send-quote
// Uses Resend REST API via native fetch (no npm packages needed)
// Env vars required:
//   RESEND_API_KEY  — from resend.com/api-keys
//   OWNER_EMAIL     — Nation's email address

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { name, email, phone, service, lineItems, total } = req.body;

  if (!name || !email || !phone || !service || !lineItems || !total) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const ownerEmail = process.env.OWNER_EMAIL;

  if (!apiKey || !ownerEmail) {
    console.error('Missing RESEND_API_KEY or OWNER_EMAIL env vars');
    return res.status(500).json({ error: 'Email service not configured' });
  }

  // ── Build line-item HTML rows ──────────────────────────────────
  const rowsHtml = lineItems.map(item => `
    <tr>
      <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;color:#4a5568;font-size:15px;">${item.label}</td>
      <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:600;color:#1b3a4b;font-size:15px;white-space:nowrap;">${item.amount}</td>
    </tr>`).join('');

  const totalRow = `
    <tr style="background:#f7f4ee;">
      <td style="padding:14px 12px;font-size:17px;font-weight:700;color:#1b3a4b;">Estimated Total</td>
      <td style="padding:14px 12px;font-size:17px;font-weight:700;color:#2a8fa8;text-align:right;">${total}</td>
    </tr>`;

  // ── Customer email ─────────────────────────────────────────────
  const customerHtml = `<!DOCTYPE html><html lang="en"><body style="margin:0;padding:0;background:#f0f0f0;font-family:Inter,Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px;">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.10);">
  <tr><td style="background:#1b3a4b;padding:36px 40px;text-align:center;">
    <p style="margin:0 0 6px;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:rgba(255,255,255,0.6);">Precision Window Cleaning</p>
    <h1 style="margin:0;font-size:26px;color:#ffffff;font-weight:700;">Your Price Estimate</h1>
    <p style="margin:8px 0 0;color:rgba(255,255,255,0.75);font-size:15px;">${service}</p>
  </td></tr>
  <tr><td style="background:#ffffff;padding:36px 40px;">
    <p style="margin:0 0 6px;color:#4a5568;font-size:15px;">Hi <strong>${name}</strong>,</p>
    <p style="margin:0 0 24px;color:#4a5568;font-size:15px;line-height:1.6;">Thanks for using our price calculator! Here's your itemized estimate. We'll confirm the exact price during your free on-site assessment.</p>
    <table width="100%" cellpadding="0" cellspacing="0" style="border-radius:8px;overflow:hidden;border:1px solid #e2e8f0;">
      <thead><tr style="background:#f7f4ee;">
        <th style="padding:10px 12px;text-align:left;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;color:#4a5568;font-weight:600;">Item</th>
        <th style="padding:10px 12px;text-align:right;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;color:#4a5568;font-weight:600;">Amount</th>
      </tr></thead>
      <tbody>${rowsHtml}${totalRow}</tbody>
    </table>
    <p style="margin:20px 0 0;font-size:13px;color:#718096;line-height:1.6;">This estimate is based on the details you entered. Final pricing may vary based on property condition, access difficulty, or additional services discovered on-site.</p>
  </td></tr>
  <tr><td style="background:#2a8fa8;padding:28px 40px;text-align:center;">
    <p style="margin:0 0 16px;color:rgba(255,255,255,0.85);font-size:15px;">Ready to book? Give us a call or reply to this email.</p>
    <a href="tel:5806789586" style="display:inline-block;background:#ffffff;color:#1b3a4b;padding:12px 28px;border-radius:6px;font-weight:700;font-size:15px;text-decoration:none;">📞 580-678-9586</a>
  </td></tr>
  <tr><td style="background:#0d2232;padding:20px 40px;text-align:center;">
    <p style="margin:0;color:rgba(255,255,255,0.45);font-size:12px;">Precision Window Cleaning · Duncan, OK · precisionwindowclean.com</p>
  </td></tr>
</table>
</td></tr></table>
</body></html>`;

  // ── Owner notification email ────────────────────────────────────
  const ownerHtml = `<!DOCTYPE html><html lang="en"><body style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#f7f4ee;">
<div style="background:#1b3a4b;border-radius:8px 8px 0 0;padding:24px 28px;">
  <h2 style="margin:0;color:#ffffff;font-size:20px;">New Quote Lead</h2>
  <p style="margin:4px 0 0;color:rgba(255,255,255,0.7);font-size:14px;">${service} · ${total}</p>
</div>
<div style="background:#ffffff;border-radius:0 0 8px 8px;padding:28px;border:1px solid #e2e8f0;border-top:none;">
  <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
    <tr><td style="padding:8px 0;border-bottom:1px solid #e2e8f0;color:#718096;font-size:14px;width:40%;">Name</td><td style="padding:8px 0;border-bottom:1px solid #e2e8f0;font-weight:600;color:#1b3a4b;">${name}</td></tr>
    <tr><td style="padding:8px 0;border-bottom:1px solid #e2e8f0;color:#718096;font-size:14px;">Email</td><td style="padding:8px 0;border-bottom:1px solid #e2e8f0;"><a href="mailto:${email}" style="color:#2a8fa8;">${email}</a></td></tr>
    <tr><td style="padding:8px 0;color:#718096;font-size:14px;">Phone</td><td style="padding:8px 0;"><a href="tel:${phone.replace(/\D/g,'')}" style="color:#2a8fa8;font-weight:700;">${phone}</a></td></tr>
  </table>
  <h3 style="margin:0 0 12px;color:#1b3a4b;font-size:15px;">Quote Breakdown — ${service}</h3>
  <table width="100%" cellpadding="0" cellspacing="0" style="border-radius:6px;overflow:hidden;border:1px solid #e2e8f0;">
    <tbody>${rowsHtml}${totalRow}</tbody>
  </table>
</div>
</body></html>`;

  // ── Send both emails via Resend REST API ───────────────────────
  try {
    const send = (payload) => fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const [customerRes, ownerRes] = await Promise.all([
      send({
        from: 'Precision Window Cleaning <quotes@precisionwindowclean.com>',
        to: email,
        subject: `Your ${service} Estimate — Precision Window Cleaning`,
        html: customerHtml,
      }),
      send({
        from: 'Precision Window Cleaning <quotes@precisionwindowclean.com>',
        to: ownerEmail,
        reply_to: email,
        subject: `New Quote Lead: ${name} — ${service} ${total}`,
        html: ownerHtml,
      }),
    ]);

    if (!customerRes.ok || !ownerRes.ok) {
      const err = await (customerRes.ok ? ownerRes : customerRes).text();
      console.error('Resend error:', err);
      return res.status(502).json({ error: 'Email delivery failed' });
    }

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('send-quote error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
};
