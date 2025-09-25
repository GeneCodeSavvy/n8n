import { Resend } from "resend";
import { RESEND_KEY } from "../constant";

type SendMailProps = {
  to: string;
  subject?: string;
  body: string;
  key?: string;
};

export const SendMail = async ({ to, subject, body, key }: SendMailProps) => {
  const resend = new Resend(key ?? RESEND_KEY);

  await resend.emails.send({
    from: "onboarding@resend.dev",
    to,
    subject: subject || "Powered by n8n",
    html: body,
  });
};
