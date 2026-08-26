import { Check } from "lucide-react";
import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { DaneIMapa, FormularzKontaktowy } from "@/components/Contact";
import { Postac } from "@/components/Postac";
import { cardClass } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { firmaZNip, adresJednolinijkowy } from "@/content/site";
import type { Locale } from "@/content/types";
import { UI } from "@/content/ui";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const pl = locale === "pl";
  return {
    title: pl ? "Kontakt" : "Contact",
    description: pl
      ? "Skontaktuj się z APIOS. Bezpłatna konsultacja i wstępna wycena w 24h."
      : "Get in touch with APIOS. Free consultation and an initial quote within 24h.",
    alternates: { canonical: pl ? "/kontakt" : "/en/kontakt" },
  };
}

/**
 * Zakładka kontaktu.
 *
 * 🔴 Formularz stoi OBOK konsultantki i zaczyna się na tej samej wysokości
 * co ona (rozkaz Szymona). Wcześniej pas z postacią i formularz były dwoma
 * osobnymi blokami jeden pod drugim: postać kończyła się na 920 px, formularz
 * zaczynał na 1164 px i nic ich ze sobą nie wiązało. Teraz obie kolumny są
 * w jednym rzędzie siatki, więc równa wysokość startu wynika z układu i nie
 * da się jej rozjechać przy zmianie treści.
 */
export default async function KontaktPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const punkty = [
    UI.contactPersonPoint1[locale],
    UI.contactPersonPoint2[locale],
    UI.contactPersonPoint3[locale],
  ];

  return (
    <>
      {/* Nagłówek strony i trzy konkrety obok niego. Konkrety stały wcześniej
          w pasie, a obok nagłówka zostawała pusta prawa połowa ekranu. */}
      <section className="bg-page pt-14 lg:pt-20">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-12">
            <div className="max-w-[52ch]">
              <h1 className="text-[clamp(28px,3.2vw,44px)]">{UI.contactTitle[locale]}</h1>
              <p className="mt-4 text-[clamp(15.5px,1.2vw,18px)] text-ink-2">
                {UI.contactLead[locale]}
              </p>
            </div>

            <ul className="grid gap-3 sm:grid-cols-3 lg:w-[520px]">
              {punkty.map((punkt) => (
                <li
                  key={punkt}
                  className={cardClass({
                    className: "flex items-start gap-2.5 px-4 py-3 text-[13.5px] leading-relaxed text-ink",
                  })}
                >
                  <Check aria-hidden="true" size={15} className="mt-0.5 shrink-0 text-green" />
                  {punkt}
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/* Pas na PEŁNĄ szerokość okna — tło idzie od krawędzi do krawędzi,
          a nie tylko wewnątrz kolumny treści. */}
      <section className="mt-12 bg-tint lg:mt-16" aria-labelledby="rozmowa">
        <Container>
          <div className="py-12 lg:py-16">
            {/* Jeden rząd siatki: formularz i kolumna z konsultantką zaczynają
                się na tej samej wysokości, bo dzielą tę samą linię startu
                wiersza — nie da się ich rozjechać zmianą treści. */}
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-12">
              <FormularzKontaktowy locale={locale} />

              {/* Zapowiedź rozmowy stoi NAD konsultantką, w jej kolumnie.
                  Wcześniej szła przez całą szerokość pasa i nad głową postaci
                  zostawało dwieście pikseli pustego błękitu — rysunek jest
                  węższy niż wysoki i nigdy nie sięgnąłby tam sam. */}
              <div className="flex flex-col lg:w-[400px] xl:w-[440px]">
                <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-accent">
                  {UI.contactPersonKicker[locale]}
                </p>
                <h2 id="rozmowa" className="mt-3 text-[clamp(24px,2.4vw,32px)]">
                  {UI.contactPersonTitle[locale]}
                </h2>
                <p className="mt-4 text-[15px] text-ink-2">{UI.contactPersonLead[locale]}</p>

                {/* Postać dobiera resztę wysokości kolumny. Jest OZDOBĄ, więc
                    na wąskim ekranie po prostu jej nie ma. */}
                <div className="relative mt-8 hidden min-h-0 flex-1 lg:block">
                  <Postac
                    slug="konsultantka-sluchawki"
                    odbij
                    krawedz="lewa"
                    sizes="(min-width: 1280px) 440px, 400px"
                    className="pointer-events-none absolute inset-0"
                  />
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-page py-14 lg:py-20">
        <Container>
          <DaneIMapa locale={locale} />

          <p className="mt-10 text-xs text-ink-3">
            {firmaZNip()} · {adresJednolinijkowy()}
          </p>
        </Container>
      </section>
    </>
  );
}
