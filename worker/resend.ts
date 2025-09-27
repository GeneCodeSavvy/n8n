import { Resend } from "resend";
import { RESEND_KEY } from "./constant";
import type { SendMailProps } from "./types";

export const SendMail = async ({ to, subject, body, key }: SendMailProps) => {
  let resend;
  if (key) {
    resend = new Resend(key);
  } else {
    resend = new Resend(RESEND_KEY);
  }

  const { error } = await resend.emails.send({
    from: "onboarding@resend.dev",
    to,
    subject: subject || "Powered by n8n",
    html: body,
  });

  if (error) {
    throw new Error(`Resend error: ${error.message}`);
  }
};
