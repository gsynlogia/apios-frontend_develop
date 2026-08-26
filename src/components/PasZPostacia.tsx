import { ArrowRight, Check } from "lucide-react";
import type { Locale } from "@/content/types";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { Postac } from "./Postac";
import { Container } from "./ui/Container";

/**
 * Pas z dużą postacią, która pokazuje, co zrobić dalej.
 *
 * Powód obecności: strona zbudowana z kafli i nagłówków jest poprawna, ale nikt
 * z niej nie mówi. Postać bez tła, przechodząca przez pas i wskazująca ręką
 * treść obok, zamienia blok informacji w rozmowę. To ten sam zabieg, którym
 * posługują się serwisy, na które patrzymy jak na przyjazne
 * (system-app.pl, home.pl) — i to on odpowiada za różnicę w odbiorze.
 *
 * Postać jest OZDOBĄ: nie ma opisu dla czytnika ekranu i nie niesie treści,
 * której nie ma w tekście obok. Na wąskim ekranie znika i nie jest wtedy
 * w ogóle pobierana — tam liczy się treść, nie gest.
 *
 * Postać przebija OBIE krawędzie tła i wystaje z nich TYLE SAMO — rysunek
 * jest zakotwiczony do obu naraz, więc stamtąd bierze wysokość i nie da się
 * tych dwóch wartości rozjechać. Liczba mieszka w `globals.css`,
 * w klasie `.apios-pas-postac`.
 *
 * 🔴 Rysunek jest WYJĘTY Z PRZEPŁYWU (`absolute`). Stojąc w przepływie, sam
 * narzucał wysokość pasa: wysoka sylwetka na podstronie usługi rozciągała go
 * do 873 px. Teraz jest odwrotnie — to pas wyznacza wysokość rysunku, a jego
 * własna wysokość bierze się WYŁĄCZNIE z treści. Żadnej wartości minimalnej:
 * pas wyższy od treści zostawia pustkę pod przyciskiem.
 */

export interface PasZPostaciaProps {
  locale: Locale;
  kicker: string;
  title: string;
  lead: string;
  /** Nazwa pliku postaci bez rozszerzenia. */
  postac: string;
  /** Odbicie lustrzane — gdy gest ma iść w stronę tekstu. */
  odbij?: boolean;
  akcja?: { href: string; label: string };
  /**
   * Konkrety wypełniające przestrzeń między tekstem a postacią.
   *
   * Bez nich pas rozpada się na dwie połowy z dziurą pośrodku — a to właśnie
   * ta dziura sprawia, że układ wygląda na niedokończony.
   */
  punkty?: readonly string[];
  /** Powierzchnia pasa — dobierana tak, by odcinał się od sąsiadów. */
  tlo?: "tint" | "sunken";
  className?: string;
}

/** Szerokość kolumny z rysunkiem — musi pomieścić najszerszą z postaci. */
const KOLUMNA_POSTACI = "w-[360px] xl:w-[430px]";

export function PasZPostacia({
  kicker,
  title,
  lead,
  postac,
  odbij = false,
  akcja,
  punkty,
  tlo = "tint",
  className,
}: PasZPostaciaProps) {
  return (
    <section
      className={cn(
        "apios-pas-postac",
        tlo === "tint" ? "bg-tint" : "bg-sunken",
        className,
      )}
    >
      <Container>
        {/* Trzy strefy zamiast dwóch: tekst, konkrety, postać. Przy dwóch
            kolumnach między nagłówkiem a postacią zostawała pusta przestrzeń
            na pół ekranu i pas rozpadał się na dwie niezwiązane połowy.

            Trzecia kolumna jest `auto`, a nie ułamkiem: rysunek ma stałą
            szerokość, więc przy ułamku wychodził poza swój tor i przy 1024 px
            rozpychał stronę o kilka pikseli. */}
        <div className="grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_auto_auto] lg:gap-10">
          <div className="self-center py-12 lg:py-10">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-accent">
              {kicker}
            </p>
            <h2 className="mt-3 text-[clamp(24px,2.6vw,36px)]">{title}</h2>
            <p className="mt-4 max-w-[46ch] text-[clamp(15px,1.15vw,17px)] text-ink-2">{lead}</p>

            {akcja === undefined ? null : (
              <Link
                href={akcja.href}
                prefetch={false}
                className="group mt-7 inline-flex items-center gap-2 rounded-md bg-accent px-6 py-3 text-[15px] font-medium text-white shadow-card transition-colors duration-200 ease-apios hover:bg-accent-2"
              >
                {akcja.label}
                <ArrowRight
                  aria-hidden="true"
                  size={16}
                  className="transition-transform duration-200 ease-apios group-hover:translate-x-1"
                />
              </Link>
            )}
          </div>

          {punkty === undefined ? null : (
            <ul className="hidden self-center py-12 lg:grid lg:w-[200px] lg:gap-3 lg:py-10 xl:w-[260px]">
              {punkty.map((punkt) => (
                <li
                  key={punkt}
                  className="flex items-start gap-2.5 rounded-lg bg-card/70 px-4 py-3 text-[13.5px] leading-relaxed text-ink shadow-card"
                >
                  <Check aria-hidden="true" size={15} className="mt-0.5 shrink-0 text-green" />
                  {punkt}
                </li>
              ))}
            </ul>
          )}

          {/* Kolumna rozciągnięta na całą wysokość pasa (`self-stretch`) jest
              układem odniesienia dla rysunku: bez tego pudełko o zerowej
              wysokości usiadłoby na dolnej krawędzi i „bottom" liczyłoby się
              od niego, a nie od pasa. Sama kolumna nie wnosi wysokości —
              jej jedyne dziecko jest wyjęte z przepływu. */}
          <div className={cn("relative hidden self-stretch lg:block", KOLUMNA_POSTACI)}>
            <Postac
              slug={postac}
              odbij={odbij}
              krawedz={odbij ? "lewa" : "prawa"}
              sizes="(min-width: 1280px) 430px, 360px"
              className="apios-pas-postac-rysunek pointer-events-none absolute"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
