"use client";

// Verkorte vragenlijst voor het eenmalige online gesprek. Dezelfde opmaak,
// hetzelfde eindpunt en dezelfde veldnamen als het volledige intakeformulier,
// zodat een inzending in het beheer op dezelfde manier te lezen is. Alleen
// de vragen die in 45 minuten nog van pas komen staan erin.
import { useState } from "react";
import styles from "./IntakeForm.module.css";
import { reportLead } from "@/components/Teller";
import { FORMULIER, KORT_TEKSTEN, type Taal } from "@/lib/intake-teksten";

function cx(...names: Array<string | false | undefined>): string {
  return names
    .filter(Boolean)
    .map((n) => styles[n as string])
    .filter(Boolean)
    .join(" ");
}

export default function KortIntakeForm({
  token,
  defaultName,
  defaultEmail,
  taal = "nl",
}: {
  token: string;
  defaultName?: string | null;
  defaultEmail?: string | null;
  taal?: Taal;
}) {
  const t = FORMULIER[taal];
  const k = KORT_TEKSTEN[taal];
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    setError("");

    const answers: Record<string, unknown> = { kort: true };
    for (const [key, value] of new FormData(e.currentTarget).entries()) {
      if (typeof value === "string") answers[key] = value;
    }

    try {
      const res = await fetch("/api/intake/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, answers }),
      });
      let json: { ok?: boolean; error?: string } = {};
      try {
        json = await res.json();
      } catch {
        json = {};
      }
      if (!res.ok || !json.ok) {
        setError(json.error || t.foutAlgemeen(res.status));
        setStatus("error");
        return;
      }
      setStatus("success");
      reportLead("intake");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError(t.foutNetwerk);
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className={styles.page}>
        <div className={styles.notice}>
          <h1>{t.bedanktKop}</h1>
          <p>{t.bedanktTekst}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <form className={styles.sheet} onSubmit={handleSubmit}>
        <header className={styles.head}>
          <div className={cx("lock-head")}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon-512.png" alt="" />
            <div className={styles.nm}>
              <b>Praktijk</b>
              <i>de Nieuwe Weelde</i>
            </div>
          </div>
          <h1>{k.kop}</h1>
          <p>{k.intro}</p>
        </header>

        <section className={styles.section}>
          <div className={cx("sec-head")}>
            <span className={cx("sec-num")}>01</span>
            <h2>{t.s01}</h2>
          </div>
          <div className={cx("grid")}>
            <div className={styles.field}>
              <label>{t.naam}</label>
              <input name="naam" type="text" defaultValue={defaultName ?? ""} required />
            </div>
            <div className={styles.field}>
              <label>{t.email}</label>
              <input name="email" type="email" defaultValue={defaultEmail ?? ""} required />
            </div>
            <div className={styles.field}>
              <label>{t.partnerNaam}</label>
              <input name="partner_naam" type="text" />
            </div>
            <div className={styles.field}>
              <label>{t.samenSinds}</label>
              <input name="samen_sinds" type="text" />
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <div className={cx("sec-head")}>
            <span className={cx("sec-num")}>02</span>
            <h2>{t.s03}</h2>
          </div>
          <div className={cx("field", "full")}>
            <span className={cx("qlabel")}>{t.probleem}</span>
            <textarea name="probleem" rows={5} required />
          </div>
          <div className={cx("field", "full")}>
            <span className={cx("qlabel")}>{t.coping}</span>
            <textarea name="coping" rows={4} />
          </div>
          <div className={cx("field", "full")}>
            <span className={cx("qlabel")}>{t.doel}</span>
            <textarea name="doel" rows={4} required />
          </div>
        </section>

        <section className={styles.section}>
          <div className={cx("care")}>
            <div className={cx("sec-head")}>
              <span className={cx("sec-num")}>03</span>
              <h2>{t.s08}</h2>
            </div>
            <p className={cx("lead")}>{t.veiligheidLead}</p>
            <div className={cx("field", "full")}>
              <span className={cx("qlabel")}>{t.veiligheidVraag}</span>
              <div className={styles.choice} style={{ margin: "6px 0 10px" }}>
                <label className={styles.opt}>
                  <input type="radio" name="veiligheid" value="nee" />
                  {t.nee}
                </label>
                <label className={styles.opt}>
                  <input type="radio" name="veiligheid" value="ja" />
                  {t.ja}
                </label>
              </div>
              <textarea name="veiligheid_toelichting" rows={3} placeholder={t.toelichtingOptioneel} />
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <div className={cx("sec-head")}>
            <span className={cx("sec-num")}>04</span>
            <h2>{t.s12}</h2>
          </div>
          <div className={cx("consent")}>
            <input type="checkbox" id="akk" name="akkoord" value="ja" required />
            <label htmlFor="akk">
              {t.consentVoor}
              <a
                href="https://www.praktijkdenieuweweelde.nl/privacyverklaring"
                target="_blank"
                rel="noopener"
              >
                {t.privacyverklaring}
              </a>
              {t.consentNa}
            </label>
          </div>
          <div className={styles.field} style={{ maxWidth: 320, marginTop: 22 }}>
            <label>{t.ondertekeningNaam}</label>
            <input name="ondertekening_naam" type="text" defaultValue={defaultName ?? ""} required />
          </div>

          <div className={cx("submit-row")}>
            <button type="submit" disabled={status === "sending"} className={cx("btn", "btn-primary")}>
              {status === "sending" ? t.bezig : k.verstuur}
            </button>
            {status === "error" && <p className={cx("error")}>{error}</p>}
          </div>
        </section>
      </form>
    </div>
  );
}
