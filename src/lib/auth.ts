import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./prisma.js";
import nodemailer from "nodemailer";
// If your Prisma file is located elsewhere, you can change the path

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false, // Use true for port 465, false for port 587
  auth: {
    user: process.env.EMAIL_USER || "default@example.com",
    pass: process.env.EMAIL_PASS || "default_password",
  },
});

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql", // or "mysql", "postgresql", ...etc
  }),
  trustedOrigins: [process.env.APP_URL || "http://localhost:3000"],
  // secret: process.env.BETTER_AUTH_SECRET || "default_secret_key",
  user: {
    additionalFields: {
      // Add any additional user fields here
      role: { type: "string", required: true, defaultValue: "customer" }, // e.g., 'customer', 'admin', 'seller'
      phone: { type: "string", required: false },
      isBanned: { type: "boolean", defaultValue: false, required: false },
    },
  },

  emailAndPassword: {
    enabled: true,
    autoSignIn: false,
    requireEmailVerification: true,
  },
  emailVerification: {
    sendVerificationEmail: async (
      { user, url, token }: { user: any; url?: string; token?: string },
      request?: any,
    ) => {
      try {
        console.log(
          `Send verification email to ${user.email} with URL: ${url} and token: ${token}`,
        );

        const verificationUrl = `${process.env.APP_URL || "http://localhost:4000"}/verify-email?token=${token}`;
        const info = await transporter.sendMail({
          from: '"medistore" <maddison53@ethereal.email>',
          to: `${user.email}, sakibuddin831@gmail.com`,
          subject: "Verify your email for MediStore",
          html: `<!DOCTYPE html>
                <html lang="en">
                  <head>
                    <meta charset="UTF-8" />
                    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                    <title>Verify Your Email</title>
                    <style>
                      body {
                        margin: 0;
                        padding: 0;
                        background-color: #f4f6f8;
                        font-family: Arial, Helvetica, sans-serif;
                      }
                      .container {
                        width: 100%;
                        padding: 40px 0;
                      }
                      .card {
                        max-width: 600px;
                        margin: 0 auto;
                        background: #ffffff;
                        border-radius: 8px;
                        overflow: hidden;
                        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
                      }
                      .header {
                        background-color: #0f172a;
                        color: #ffffff;
                        padding: 20px;
                        text-align: center;
                      }
                      .content {
                        padding: 30px;
                        color: #333333;
                        line-height: 1.6;
                      }
                      .button-wrapper {
                        text-align: center;
                        margin: 30px 0;
                      }
                      .button {
                        display: inline-block;
                        padding: 14px 28px;
                        background-color: #2563eb;
                        color: #ffffff !important;
                        text-decoration: none;
                        border-radius: 6px;
                        font-weight: bold;
                      }
                      .footer {
                        padding: 20px;
                        text-align: center;
                        font-size: 12px;
                        color: #777777;
                        background-color: #f9fafb;
                      }
                      .link {
                        word-break: break-all;
                        color: #2563eb;
                      }
                    </style>
                  </head>

                  <body>
                    <div class="container">
                      <div class="card">
                        <div class="header">
                          <h1>MediStore</h1>
                        </div>

                        <div class="content">
                          <p>Hi <strong>${user.name || "there"}</strong>,</p>

                          <p>
                            Thank you for signing up for <strong>Prisma Blog</strong>.
                            Please verify your email address to activate your account.
                          </p>

                          <div class="button-wrapper">
                            <a href="${verificationUrl}" class="button">
                              Verify Email
                            </a>
                          </div>

                          <p>
                            If the button above doesn’t work, copy and paste the link below into
                            your browser:
                          </p>

                          <p class="link">${verificationUrl}</p>

                          <p>
                            This link will expire for security reasons. If you didn’t create an
                            account, you can safely ignore this email.
                          </p>

                          <p>Best regards,<br />Prisma Blog Team</p>
                        </div>

                        <div class="footer">
                          © ${new Date().getFullYear()} Prisma Blog. All rights reserved.
                        </div>
                      </div>
                    </div>
                  </body>
                </html>
                `, // HTML version of the message
        });
      } catch (error: unknown) {
        console.error("Error sending verification email:", error);
      }
    },
    autoSignInAfterVerification: true,
  },
  socialProviders: {
    google: {
      prompt: "select_account consent",
      accessType:"offline",
      enabled: true,
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,

    },
  }
});
