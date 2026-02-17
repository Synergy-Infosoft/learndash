import { env } from '../config/env';

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
}

export const sendEmail = async (options: SendEmailOptions): Promise<void> => {
  if (env.USE_MOCK_SERVICES) {
    console.log('═══════════════════════════════════════');
    console.log('📧 MOCK EMAIL');
    console.log(`To: ${options.to}`);
    console.log(`Subject: ${options.subject}`);
    console.log(`Body: ${options.html}`);
    console.log('═══════════════════════════════════════');
    return;
  }

  // Real Resend integration
  const { Resend } = await import('resend');
  const resend = new Resend(env.RESEND_API_KEY);

  await resend.emails.send({
    from: 'LearnDash <noreply@learndash.com>',
    to: options.to,
    subject: options.subject,
    html: options.html,
  });
};

export const sendVerificationEmail = async (
  email: string,
  token: string
): Promise<void> => {
  const verifyUrl = `${env.FRONTEND_URL}/verify-email?token=${token}`;

  if (env.USE_MOCK_SERVICES) {
    console.log('═══════════════════════════════════════');
    console.log('📧 VERIFICATION EMAIL (MOCK)');
    console.log(`To: ${email}`);
    console.log(`Verify URL: ${verifyUrl}`);
    console.log('═══════════════════════════════════════');
    return;
  }

  await sendEmail({
    to: email,
    subject: 'Verify your email - LearnDash',
    html: `
      <h1>Welcome to LearnDash!</h1>
      <p>Click the link below to verify your email address:</p>
      <a href="${verifyUrl}">${verifyUrl}</a>
      <p>This link expires in 24 hours.</p>
    `,
  });
};
