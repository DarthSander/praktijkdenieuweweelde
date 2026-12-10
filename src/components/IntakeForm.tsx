"use client";

// Intakeformulier — opgebouwd volgens het vastgestelde ontwerp van
// Praktijk de Nieuwe Weelde. Alle antwoorden worden als één `answers`-object
// (JSONB) opgeslagen via /api/intake/submit, dus uitbreiden kan zonder
// database-wijziging: geef nieuwe velden simpelweg een `name`.
import { useEffect, useRef, useState } from "react";
import styles from "./IntakeForm.module.css";
import { reportLead } from "@/components/Teller";
import { FORMULIER, ONDERWERPEN, type Taal } from "@/lib/intake-teksten";

// Combineert module-classnames (incl. kebab-case) tot één className-string.
function cx(...names: Array<string | false | undefined>): string {
  return names
    .filter(Boolean)
    .map((n) => styles[n as string])
    .filter(Boolean)
    .join(" ");
}

export default function IntakeForm({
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
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");

  // Interactieve onderdelen die geen native form-velden zijn:
  const [vast, setVast] = useState<number | null>(null);
  const [matrix, setMatrix] = useState<Record<number, number>>({});
  const [tops, setTops] = useState<number[]>([]);

  // Datum van ondertekening: prefill vandaag via een ref (uncontrolled), zodat
  // er geen hydration-mismatch ontstaat en de gebruiker hem nog kan aanpassen.
  const dateRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (dateRef.current && !dateRef.current.value) {
      const now = new Date();
      const dd = String(now.getDate()).padStart(2, "0");
      const mm = String(now.getMonth() + 1).padStart(2, "0");
      dateRef.current.value = `${dd}-${mm}-${now.getFullYear()}`;
    }
  }, []);

  function toggleTop(idx: number) {
    setTops((prev) => {
      if (prev.includes(idx)) return prev.filter((i) => i !== idx);
      if (prev.length >= 3) return prev;
      return [...prev, idx];
    });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    setError("");

    const form = e.currentTarget;
    const formData = new FormData(form);
    const answers: Record<string, unknown> = {};
    for (const [key, value] of formData.entries()) {
      answers[key] = value;
    }

    // Niet-native onderdelen toevoegen, in leesbare vorm voor de admin.
    answers["vastbesloten_0_10"] = vast;
    // De sleutels blijven Nederlands, ook bij een Engels formulier, zodat alle
    // inzendingen in het beheer op dezelfde manier te lezen zijn.
    answers["tevredenheid"] = Object.fromEntries(
      ONDERWERPEN.map((o, i) => [o.sleutel, matrix[i] ?? null])
    );
    answers["belangrijkste_onderwerpen"] = tops.map((i) => ONDERWERPEN[i].sleutel);

    try {
      const res = await fetch("/api/intake/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, answers }),
      });
      // Een stukgelopen server stuurt soms geen json terug. Dan tonen we de
      // foutcode, want "er ging iets mis" is niet te onderzoeken.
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
          <h1>{t.kop}</h1>
          <p>{t.intro}</p>
        </header>

        <div className={styles.body}>
          {/* 01 Persoonlijke gegevens */}
          <section className={styles.section}>
            <div className={cx("sec-head")}>
              <span className={cx("sec-num")}>01</span>
              <h2>{t.s01}</h2>
            </div>
            <div className={styles.grid}>
              <div className={styles.field}>
                <label>{t.naam}</label>
                <input name="naam" type="text" defaultValue={defaultName ?? ""} required />
              </div>
              <div className={styles.field}>
                <label>{t.partnerNaam}</label>
                <input name="partner_naam" type="text" />
              </div>
              <div className={styles.field}>
                <label>{t.geboortedatum}</label>
                <input name="gebdatum" type="text" placeholder={t.datumHint} />
              </div>
              <div className={styles.field}>
                <label>{t.telefoon}</label>
                <input name="tel" type="tel" />
              </div>
              <div className={styles.field}>
                <label>{t.email}</label>
                <input name="email" type="email" defaultValue={defaultEmail ?? ""} />
              </div>
              <div className={styles.field}>
                <label>{t.werk}</label>
                <input name="werk" type="text" />
              </div>
              <div className={cx("field", "full")}>
                <label>{t.adres}</label>
                <input name="adres" type="text" />
              </div>
            </div>
          </section>

          {/* 02 Jullie relatie */}
          <section className={styles.section}>
            <div className={cx("sec-head")}>
              <span className={cx("sec-num")}>02</span>
              <h2>{t.s02}</h2>
            </div>
            <div className={styles.grid}>
              <div className={styles.field}>
                <label>{t.samenSinds}</label>
                <input name="samen_sinds" type="text" />
              </div>
              <div className={styles.field}>
                <label>{t.samenwonend}</label>
                <div className={styles.choice}>
                  <label className={styles.opt}>
                    <input type="radio" name="samenwonend" value="ja" />
                    {t.ja}
                  </label>
                  <label className={styles.opt}>
                    <input type="radio" name="samenwonend" value="nee" />
                    {t.nee}
                  </label>
                </div>
              </div>
              <div className={styles.field}>
                <label>{t.kinderen}</label>
                <div className={styles.choice}>
                  <label className={styles.opt}>
                    <input type="radio" name="kinderen" value="ja" />
                    {t.ja}
                  </label>
                  <label className={styles.opt}>
                    <input type="radio" name="kinderen" value="nee" />
                    {t.nee}
                  </label>
                </div>
              </div>
              <div className={styles.field}>
                <label>{t.kinderenDetail}</label>
                <input name="kinderen_detail" type="text" />
              </div>
            </div>
          </section>

          {/* 03 Het vraagstuk */}
          <section className={styles.section}>
            <div className={cx("sec-head")}>
              <span className={cx("sec-num")}>03</span>
              <h2>{t.s03}</h2>
            </div>
            <div className={cx("field", "full")} style={{ marginBottom: 20 }}>
              <span className={cx("qlabel")}>{t.probleem}</span>
              <textarea className={cx("lines", "tall")} name="probleem" />
            </div>
            <div className={cx("field", "full")} style={{ marginBottom: 20 }}>
              <span className={cx("qlabel")}>{t.tijdpad}</span>
              <textarea className={cx("lines")} name="tijdpad" />
            </div>
            <div className={cx("field", "full")} style={{ marginBottom: 20 }}>
              <span className={cx("qlabel")}>{t.ontwikkeling}</span>
              <div className={styles.choice} style={{ margin: "4px 0 10px" }}>
                <label className={styles.opt}>
                  <input type="radio" name="ontwikkeling" value="erger geworden" />
                  {t.erger}
                </label>
                <label className={styles.opt}>
                  <input type="radio" name="ontwikkeling" value="stabiel gebleven" />
                  {t.stabiel}
                </label>
                <label className={styles.opt}>
                  <input type="radio" name="ontwikkeling" value="verminderd" />
                  {t.verminderd}
                </label>
              </div>
              <textarea
                className={cx("lines")}
                name="ontwikkeling_toelichting"
                placeholder={t.toelichting}
              />
            </div>
            <div className={cx("field", "full")}>
              <span className={cx("qlabel")}>{t.laatsteKeer}</span>
              <textarea className={cx("lines", "tall")} name="laatste_keer" />
            </div>

            <div className={cx("field", "full")}>
              <span className={cx("qlabel")}>{t.coping}</span>
              <textarea className={cx("lines")} name="coping" />
            </div>
          </section>

          {/* 04 Jouw beleving */}
          <section className={styles.section}>
            <div className={cx("sec-head")}>
              <span className={cx("sec-num")}>04</span>
              <h2>{t.s04}</h2>
            </div>
            <div className={cx("field", "full")} style={{ marginBottom: 20 }}>
              <span className={cx("qlabel")}>{t.gedachten}</span>
              <textarea className={cx("lines")} name="gedachten" />
            </div>
            <div className={cx("field", "full")} style={{ marginBottom: 20 }}>
              <span className={cx("qlabel")}>{t.emoties}</span>
              <textarea className={cx("lines")} name="emoties" />
            </div>
            <div className={cx("field", "full")}>
              <span className={cx("qlabel")}>{t.lichaam}</span>
              <textarea className={cx("lines")} name="lichaam" />
            </div>
          </section>

          {/* 05 Doelen en sterke kanten */}
          <section className={styles.section}>
            <div className={cx("sec-head")}>
              <span className={cx("sec-num")}>05</span>
              <h2>{t.s05}</h2>
            </div>
            <div className={cx("field", "full")}>
              <span className={cx("qlabel")}>{t.doel}</span>
              <textarea className={cx("lines", "tall")} name="doel" />
            </div>

            <div className={cx("field", "full")}>
              <span className={cx("qlabel")}>{t.merken}</span>
              <textarea className={cx("lines")} name="merken" />
            </div>

            <div className={cx("field", "full")}>
              <span className={cx("qlabel")}>{t.sterkeKanten}</span>
              <textarea className={cx("lines")} name="sterke_kanten" />
            </div>
          </section>

          {/* 06 Tevredenheid per onderwerp */}
          <section className={styles.section}>
            <div className={cx("sec-head")}>
              <span className={cx("sec-num")}>06</span>
              <h2>{t.s06}</h2>
            </div>
            <p className={cx("sec-note")}>{t.tevredenheidNote}</p>
            <div className={cx("m-legend")}>
              <span>
                {t.legendaLaag}
                <i style={{ fontStyle: "normal" }}>{t.legendaHoog}</i>
              </span>
            </div>
            <div>
              {ONDERWERPEN.map((o, ri) => (
                <div className={cx("mrow")} key={o.sleutel}>
                  <div className={cx("mlabel")}>
                    {ri + 1}. {o[taal]}
                  </div>
                  <div className={cx("mpips")}>
                    {Array.from({ length: 7 }, (_, k) => k + 1).map((v) => (
                      <div
                        key={v}
                        className={cx("mp", matrix[ri] === v && "on")}
                        onClick={() =>
                          setMatrix((prev) => ({ ...prev, [ri]: v }))
                        }
                        role="button"
                        aria-label={`${o[taal]}: ${v}`}
                      >
                        {v}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className={cx("field", "full")} style={{ marginTop: 26 }}>
              <span className={cx("qlabel")}>{t.topDrie}</span>
              <div className={cx("chips")}>
                {ONDERWERPEN.map((o, ri) => {
                  const on = tops.includes(ri);
                  return (
                    <button
                      type="button"
                      key={o.sleutel}
                      className={cx("chip", on && "on")}
                      disabled={!on && tops.length >= 3}
                      onClick={() => toggleTop(ri)}
                    >
                      {o[taal]}
                    </button>
                  );
                })}
              </div>
              <div className={cx("chip-count")}>{t.gekozen(tops.length)}</div>
            </div>
          </section>

          {/* 07 Begeleiding */}
          <section className={styles.section}>
            <div className={cx("sec-head")}>
              <span className={cx("sec-num")}>07</span>
              <h2>{t.s07}</h2>
            </div>
            <div className={cx("field", "full")}>
              <span className={cx("qlabel")}>{t.andereBegeleiding}</span>
              <textarea className={cx("lines")} name="andere_begeleiding" />
            </div>
          </section>

          {/* 08 Veiligheid */}
          <section className={styles.section}>
            <div className={cx("care")}>
              <div className={cx("sec-head")}>
                <span className={cx("sec-num")}>08</span>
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
                  <label className={styles.opt}>
                    <input type="radio" name="veiligheid" value="bespreken" />
                    {t.liefstBespreken}
                  </label>
                </div>
                <textarea
                  className={cx("lines")}
                  name="veiligheid_toelichting"
                  placeholder={t.toelichtingOptioneel}
                />
              </div>
            </div>
          </section>

          {/* 09 Motivatie */}
          <section className={styles.section}>
            <div className={cx("sec-head")}>
              <span className={cx("sec-num")}>09</span>
              <h2>{t.s09}</h2>
            </div>
            <div className={cx("scale-wrap")}>
              <div className={cx("who")}>{t.vastbesloten}</div>
              <div className={cx("scale")}>
                {Array.from({ length: 11 }, (_, v) => (
                  <div
                    key={v}
                    className={cx("pip", vast === v && "on")}
                    onClick={() => setVast(v)}
                    role="button"
                    aria-label={t.schaalLabel(v)}
                  >
                    {v}
                  </div>
                ))}
              </div>
              <div className={cx("scale-ends")}>
                <span>{t.schaalLaag}</span>
                <span>{t.schaalHoog}</span>
              </div>
            </div>
            <div className={cx("field", "full")} style={{ marginTop: 18 }}>
              <span className={cx("qlabel")}>{t.einde}</span>
              <div className={styles.choice} style={{ margin: "6px 0 10px" }}>
                <label className={styles.opt}>
                  <input type="radio" name="einde" value="nee" />
                  {t.nee}
                </label>
                <label className={styles.opt}>
                  <input type="radio" name="einde" value="soms" />
                  {t.soms}
                </label>
                <label className={styles.opt}>
                  <input type="radio" name="einde" value="ja, serieus" />
                  {t.jaSerieus}
                </label>
              </div>
              <textarea
                className={cx("lines")}
                name="einde_toelichting"
                placeholder={t.toelichtingOptioneel}
              />
            </div>
          </section>

          {/* 10 Verwachtingen */}
          <section className={styles.section}>
            <div className={cx("sec-head")}>
              <span className={cx("sec-num")}>10</span>
              <h2>{t.s10}</h2>
            </div>
            <div className={cx("field", "full")}>
              <span className={cx("qlabel")}>{t.verwachtingen}</span>
              <textarea className={cx("lines")} name="verwachtingen" />
            </div>
          </section>

          {/* 11 Tot slot */}
          <section className={styles.section}>
            <div className={cx("sec-head")}>
              <span className={cx("sec-num")}>11</span>
              <h2>{t.s11}</h2>
            </div>
            <div className={cx("field", "full")} style={{ marginBottom: 20 }}>
              <span className={cx("qlabel")}>{t.overig}</span>
              <textarea className={cx("lines")} name="overig" />
            </div>
            <div className={cx("field", "full")}>
              <label>{t.herkomst}</label>
              <input
                name="herkomst"
                type="text"
                placeholder={t.herkomstHint}
              />
            </div>
          </section>

          {/* 12 Digitale ondertekening */}
          <section className={styles.section}>
            <div className={cx("sec-head")}>
              <span className={cx("sec-num")}>12</span>
              <h2>{t.s12}</h2>
            </div>
            <p className={cx("sec-note")} style={{ margin: "-6px 0 18px 42px" }}>
              {t.ondertekeningNote}
            </p>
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
            <div className={cx("sign")}>
              <div className={styles.field}>
                <label>{t.ondertekeningNaam}</label>
                <input
                  name="ondertekening_naam"
                  type="text"
                  defaultValue={defaultName ?? ""}
                  required
                />
              </div>
              <div className={styles.field}>
                <label>{t.plaats}</label>
                <input name="plaats" type="text" required />
              </div>
            </div>
            <div className={cx("field")} style={{ maxWidth: 220, marginTop: 22 }}>
              <label>{t.datum}</label>
              <input
                ref={dateRef}
                name="datum"
                type="text"
                placeholder={t.datumHint}
                defaultValue=""
                required
              />
            </div>

            <div className={cx("submit-row")}>
              <button
                type="submit"
                disabled={status === "sending"}
                className={cx("btn", "btn-primary")}
              >
                {status === "sending" ? t.bezig : t.verstuur}
              </button>
              {status === "error" && <p className={cx("error")}>{error}</p>}
            </div>
            <p
              className={cx("chip-count")}
              style={{ marginTop: 4 }}
            >
              {t.alleenViaLink}
            </p>
          </section>
        </div>

        <footer className={styles.foot}>
          <div className={cx("lock")}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon-512.png" alt="" />
            <div className={styles.nm}>
              <b>Praktijk</b>
              <i>de Nieuwe Weelde</i>
              <span>{t.voetOnder}</span>
            </div>
          </div>
          <div className={cx("contact")}>
            <div className={cx("row")}>
              <span>{t.voetRol}</span>
            </div>
            <div className={cx("row")}>
              <a href="mailto:info@praktijkdenieuweweelde.nl">
                info@praktijkdenieuweweelde.nl
              </a>
            </div>
            <div className={cx("row")}>
              <span>{t.voetContact}</span>
            </div>
          </div>
        </footer>
      </form>
    </div>
  );
}
