import { Mail, MapPin, Phone } from "lucide-react";
import { SITE, adresJednolinijkowy } from "@/content/site";
import type { Locale } from "@/content/types";
import { UI, ui } from "@/content/ui";
import { cn } from "@/lib/utils";
import { ContactForm } from "./contact/ContactForm";
import { MapaSiedziby } from "./MapaSiedziby";
import { cardClass } from "./ui/Card";
import { Eyebrow } from "./ui/Eyebrow";

/** Wspólny wygląd odnośników kontaktowych — trzy razy ten sam układ. */
const KAFELEK_KONTAKTU =
  "flex items-center gap-3 text-[15px] text-ink transition-colors duration-200 ease-apios hover:text-accent";
const IKONA_KONTAKTU =
  "flex size-11 shrink-0 items-center justify-center rounded-full bg-tint";

function DaneKontaktowe({ locale }: { locale: Locale }) {
  const t = ui(locale);

  const pozycje = [
    { klucz: "mail", href: `mailto:${SITE.email}`, ikona: Mail, tresc: SITE.email },
    SITE.phone !== null && SITE.phoneHref !== null
      ? { klucz: "tel", href: `tel:${SITE.phoneHref}`, ikona: Phone, tresc: SITE.phone }
      : null,
    { klucz: "adres", href: null, ikona: MapPin, tresc: adresJednolinijkowy() },
  ].filter((p) => p !== null);

  return (
    <div>
      <Eyebrow>{t("contact")}</Eyebrow>

      {/* Pozycje leżą OBOK siebie i dzielą się szerokością po równo. W pionowej
          kolumnie obok mapy wysokiej na 460 px zostawało pod nimi pół ekranu
          pustki. `flex-1` sprawia, że rząd wypełnia się przy dowolnej liczbie
          pozycji — także wtedy, gdy dojdzie numer telefonu. */}
      <ul className="mt-6 flex flex-wrap gap-4">
        {pozycje.map((pozycja) => (
          <li key={pozycja.klucz} className={cardClass({ className: "min-w-[240px] flex-1 px-5 py-4" })}>
            {pozycja.href === null ? (
              <span className={cn(KAFELEK_KONTAKTU, "text-ink-2")}>
                <span className={IKONA_KONTAKTU}>
                  <pozycja.ikona aria-hidden="true" size={17} className="text-accent" />
                </span>
                {pozycja.tresc}
              </span>
            ) : (
              <a href={pozycja.href} className={KAFELEK_KONTAKTU}>
                <span className={IKONA_KONTAKTU}>
                  <pozycja.ikona aria-hidden="true" size={17} className="text-accent" />
                </span>
                {pozycja.tresc}
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export interface ContactProps {
  locale: Locale;
}

/**
 * Biała karta z formularzem — jedyna droga wysłania zapytania z serwisu.
 *
 * Formularz wrócił 2026-08-26 na polecenie Szymona — tym razem naprawdę
 * wysyła wiadomość (trasa `/api/kontakt` i poczta Postmark), więc nie jest
 * ozdobą. Odnośnik `mailto:` zostaje w danych kontaktowych dla tych, którzy
 * wolą własny program pocztowy.
 *
 * 🔴 Karta jest osobnym komponentem, bo na zakładce kontaktu stoi W PASIE,
 * obok konsultantki, a nie pod nią. Wcześniej formularz, dane firmy i mapa
 * były jednym blokiem pod pasem i postać wisiała nad nimi bez związku.
 *
 * `locale` przychodzi z serwera — dzięki temu komponent nie potrzebuje
 * w przeglądarce biblioteki tłumaczeń.
 */
export function FormularzKontaktowy({ locale }: ContactProps) {
  return (
    <div className="min-w-0 rounded-xl border border-line bg-card p-6 shadow-card sm:p-8 lg:p-10">
      <h2 className="text-[clamp(21px,2.2vw,28px)]">{UI.formHeading[locale]}</h2>
      <p className="mt-3 max-w-[52ch] text-[15px] text-ink-2">{UI.formLead[locale]}</p>

      <div className="mt-8">
        <ContactForm locale={locale} />
      </div>
    </div>
  );
}

/**
 * Dane firmy i mapa z siedzibą — blok pod pasem z formularzem.
 *
 * Dane leżą w rzędzie NAD mapą, a mapa idzie przez całą szerokość. Ustawione
 * obok siebie w dwóch kolumnach dawały krótką listę przy wysokiej mapie i pod
 * listą zostawało pół ekranu pustki.
 */
export function DaneIMapa({ locale }: ContactProps) {
  return (
    <div>
      <DaneKontaktowe locale={locale} />

      <div className="mt-12">
        <MapaSiedziby locale={locale} />
      </div>
    </div>
  );
}
