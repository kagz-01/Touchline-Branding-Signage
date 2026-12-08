import nodemailer from 'nodemailer';

type EmailMessage = {
  to: string;
  subject: string;
  text: string;
  html?: string;
};

export function isEmailConfigured(): boolean {
  return Boolean(
    process.env.EMAIL_SERVER_HOST
      && process.env.EMAIL_SERVER_USER
      && process.env.EMAIL_SERVER_PASSWORD,
  );
}

export async function sendConfiguredEmail(message: EmailMessage): Promise<void> {
  const host = process.env.EMAIL_SERVER_HOST;
  const user = process.env.EMAIL_SERVER_USER;
  const password = process.env.EMAIL_SERVER_PASSWORD;

  if (!host || !user || !password) {
    throw new Error('Transactional email is not configured.');
  }

  const port = Number(process.env.EMAIL_SERVER_PORT) || 587;
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass: password },
  });

  await transporter.sendMail({
    from: process.env.EMAIL_FROM ?? '"Touchline Website" <no-reply@touchlineltd.co.ke>',
    ...message,
  });
}
