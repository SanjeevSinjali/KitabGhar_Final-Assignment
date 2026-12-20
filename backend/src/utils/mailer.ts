import nodemailer, { type Transporter } from "nodemailer";

let transporter: Transporter | null = null;

function getTransporter() {
  if (!transporter) {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      throw new Error("EMAIL_USER or EMAIL_PASS is missing in .env");
    }
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    });
  }
  return transporter;
}

// Sends the 6-digit code in a simple KitabGhar-styled email
export async function sendCodeEmail(to: string, name: string, code: string, purpose: "reset" | "change") {
  const title = purpose === "reset" ? "Reset your password" : "Change your password";
  const html = `
  <div style="font-family:Inter,Arial,sans-serif;background:#F6F4F9;padding:32px">
    <div style="max-width:440px;margin:0 auto;background:#fff;border-radius:20px;padding:32px;border:1px solid #EEEAF3">
      <h1 style="margin:0 0 8px;font-size:22px;color:#1B1830">Kitab<span style="color:#B0306E">Ghar</span></h1>
      <h2 style="margin:16px 0 8px;font-size:20px;color:#1B1830">${title}</h2>
      <p style="margin:0 0 20px;color:#5E5A6B;font-size:15px">Hi ${name}, here is your code:</p>
      <div style="font-size:34px;font-weight:700;letter-spacing:10px;color:#3D2C8D;background:#F5F5F8;border-radius:12px;padding:16px;text-align:center">${code}</div>
      <p style="margin:20px 0 0;color:#5E5A6B;font-size:14px">It works for <strong>10 minutes</strong>. If you didn't ask for this, you can ignore this email.</p>
    </div>
  </div>`;

  await getTransporter().sendMail({
    from: `"KitabGhar" <${process.env.EMAIL_USER}>`,
    to,
    subject: `${code} is your KitabGhar code`,
    html,
  });
}
