const nodemailer = require('nodemailer');

function getTransport() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_PORT || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return null;
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
}

async function sendEmail({ to, subject, text }) {
  if (!to) return { sent: false, reason: 'No recipient' };

  const transport = getTransport();
  if (!transport) {
    console.log(`[email] ${to}: ${subject}\n${text}`);
    return { sent: true, mode: 'console' };
  }

  await transport.sendMail({
    from: process.env.SMTP_FROM || 'no-reply@example.com',
    to,
    subject,
    text
  });

  return { sent: true, mode: 'smtp' };
}

async function sendSms({ to, message }) {
  if (!to) return { sent: false, reason: 'No phone number' };
  if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN || !process.env.TWILIO_FROM) {
    console.log(`[sms] ${to}: ${message}`);
    return { sent: true, mode: 'console' };
  }

  const twilio = require('twilio');
  const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  await client.messages.create({
    body: message,
    from: process.env.TWILIO_FROM,
    to
  });
  return { sent: true, mode: 'twilio' };
}

async function notifyVisitor(visitor, subject, text) {
  const results = [];
  if (visitor.email) results.push(sendEmail({ to: visitor.email, subject, text }));
  if (visitor.phone) results.push(sendSms({ to: visitor.phone, message: text }));
  return Promise.all(results);
}

module.exports = { sendEmail, sendSms, notifyVisitor };
