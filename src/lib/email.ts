// Meldingen aan Eva gaan via haar eigen mailserver, dezelfde die de
// intakemails verstuurt. Hiervoor liep dit via Web3Forms. Dat account
// nam niets meer aan, waardoor contactverzoeken, adviesaanvragen en
// boekingen wel werden opgeslagen maar nooit gemeld werden.
import { getFrom, getTransport } from "@/lib/intake-mail";

type SendArgs = {
  subject: string;
  body: string;
  toEmail?: string; // standaard EVA_EMAIL, anders MAIL_TO, anders het SMTP-postvak
  replyTo?: string; // zodat Antwoorden in de mail bij de afzender uitkomt
};

export async function sendNotificationEmail({ subject, body, toEmail, replyTo }: SendArgs) {
  const to = toEmail || process.env.EVA_EMAIL || process.env.MAIL_TO || process.env.SMTP_USER;
  if (!to) throw new Error("Geen ontvanger voor de melding (EVA_EMAIL/MAIL_TO/SMTP_USER).");

  await getTransport().sendMail({
    from: getFrom(),
    to,
    replyTo,
    subject,
    text: body,
  });
}
