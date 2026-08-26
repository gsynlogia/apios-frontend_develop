import { expect, test } from "@playwright/test";

/**
 * Formularz kontaktowy — jedyna droga wysłania zapytania z serwisu.
 *
 * Testy sprawdzają to, co widzi i robi człowiek, oraz bramy po stronie serwera.
 * Pełnej wysyłki tu nie ma świadomie: każde uruchomienie testów wysyłałoby
 * prawdziwy list do skrzynki firmy. Wysyłka została potwierdzona osobno,
 * listem, który dotarł.
 */

test.describe("Formularz kontaktowy", () => {
  test("formularz stoi obok konsultantki, a nie pod nią", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto("/kontakt");
    await page.waitForTimeout(800);

    const miara = await page.evaluate(() => {
      const karta = document.querySelector("form")!.closest("[class*='rounded-xl']")!;
      const postac = [...document.querySelectorAll('img[src*="/images/postacie/"]')].find(
        (i) => i.getClientRects().length > 0,
      )!;
      const rk = karta.getBoundingClientRect();
      const rp = postac.getBoundingClientRect();
      return {
        odstepWBok: Math.round(rp.left - rk.right),
        roznicaDolu: Math.round(rp.bottom - rk.bottom),
      };
    });

    // Do 2026-08-26 postać kończyła się na 920 px, a formularz zaczynał na 1164 px —
    // stały jeden pod drugim i nic ich ze sobą nie wiązało.
    expect(miara.odstepWBok).toBeGreaterThan(0);
    // Wspólna dolna linia: obie kolumny są w tym samym wierszu siatki.
    expect(Math.abs(miara.roznicaDolu)).toBeLessThanOrEqual(2);
  });

  test("zakładka kontaktu ma formularz z kompletem pól", async ({ page }) => {
    await page.goto("/kontakt");

    const formularz = page.locator("main form");
    await expect(formularz).toBeVisible();

    // Każde pole ma etykietę powiązaną z kontrolką — bez tego czytnik ekranu
    // mówi tylko „pole edycji".
    await expect(page.getByLabel(/imię i nazwisko/i)).toBeVisible();
    await expect(page.getByLabel(/adres e-mail/i)).toBeVisible();
    await expect(page.getByLabel(/telefon/i)).toBeVisible();
    await expect(page.getByLabel(/^temat/i)).toBeVisible();
    await expect(page.getByLabel(/wiadomość/i)).toBeVisible();
    await expect(formularz.getByRole("checkbox")).toBeVisible();
  });

  test("pas z konsultantką ciągnie się przez całą szerokość okna", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto("/kontakt");
    await page.waitForTimeout(600);

    // Tło pasa ma iść od krawędzi do krawędzi, a nie kończyć się na szerokości
    // kolumny z treścią — tak jak w pasie „Pomagamy, bo lubimy".
    const wynik = await page.evaluate(() => {
      const postac = document.querySelector('img[src*="konsultantka"]');
      const pas = postac?.closest("section");
      if (pas === null || pas === undefined) {
        return null;
      }
      const rama = pas.getBoundingClientRect();
      // `body`, nie `documentElement`: pasek przewijania ma zarezerwowane
      // miejsce (`scrollbar-gutter: stable`), którego html nie odlicza.
      return { szerokosc: rama.width, lewa: rama.x, okno: document.body.clientWidth };
    });

    expect(wynik).not.toBeNull();
    expect(wynik!.szerokosc).toBeGreaterThanOrEqual(wynik!.okno - 1);
    expect(wynik!.lewa).toBeLessThanOrEqual(1);
  });

  test("podstrona usługi ma formularz z tematem ustalonym z góry", async ({ page }) => {
    await page.goto("/oferta/seo");

    const sekcja = page.locator("#zapytanie");
    await expect(sekcja).toBeVisible();
    await expect(sekcja).toContainText(/dotyczy/i);
    await expect(sekcja).toContainText(/pozycjonowanie/i);

    // Skoro temat jest znany, nikt nie ma go wpisywać ręcznie.
    await expect(sekcja.locator('input[name="temat"]')).toHaveCount(0);
  });

  test("przycisk pakietu prowadzi do formularza, nie do programu pocztowego", async ({ page }) => {
    await page.goto("/oferta/seo");

    const przycisk = page.locator("#pakiety a").first();
    await expect(przycisk).toHaveAttribute("href", "#zapytanie");
  });

  test("nigdzie na podstronie usługi nie został odnośnik mailto", async ({ page }) => {
    await page.goto("/oferta/strony-internetowe");

    // Zapytania mają iść formularzem — odnośnik `mailto:` działa tylko
    // u ludzi z ustawionym programem pocztowym.
    await expect(page.locator('main a[href^="mailto:"]')).toHaveCount(0);
  });

  test("pole-pułapka jest schowane przed człowiekiem", async ({ page }) => {
    await page.goto("/kontakt");

    const pulapka = page.locator('input[name="firma"]');
    await expect(pulapka).toHaveCount(1);

    // Pułapka MUSI zostać w kodzie strony — inaczej automat jej nie wypełni.
    // Chodzi o to, żeby nie zobaczył jej człowiek: stoi poza obszarem strony
    // i jest wyjęta z kolejności klawisza Tab.
    const pudelko = await pulapka.boundingBox();
    expect(pudelko?.x ?? 0).toBeLessThan(0);
    await expect(pulapka).toHaveAttribute("tabindex", "-1");
  });

  test("widać informację o zabezpieczeniu formularza", async ({ page }) => {
    await page.goto("/kontakt");

    await expect(page.getByText(/turnstile/i)).toBeVisible();
  });

  test("formularz mieści się na wąskim ekranie", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto("/kontakt");

    const szerokoscPola = (await page.locator('input[name="imie"]').boundingBox())?.width ?? 0;
    expect(szerokoscPola).toBeGreaterThan(200);
    expect(szerokoscPola).toBeLessThanOrEqual(360);

    // Strona nie może przewijać się w bok — to najczęstszy błąd na telefonie.
    const przewijanie = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(przewijanie).toBeLessThanOrEqual(1);
  });
});

test.describe("Trasa /api/kontakt", () => {
  test("odrzuca zgłoszenie bez potwierdzenia Turnstile", async ({ request }) => {
    const odpowiedz = await request.post("/api/kontakt", {
      headers: { "x-forwarded-for": "203.0.113.10" },
      data: {
        imie: "Jan Kowalski",
        email: "jan@example.com",
        temat: "Pytanie",
        wiadomosc: "Treść wiadomości o długości ponad dwadzieścia znaków.",
        zgoda: true,
      },
    });

    expect(odpowiedz.status()).toBe(403);
    expect(await odpowiedz.json()).toEqual({ blad: "weryfikacja" });
  });

  test("odrzuca żądanie, które nie jest poprawnym JSON-em", async ({ request }) => {
    const odpowiedz = await request.post("/api/kontakt", {
      headers: { "Content-Type": "application/json", "x-forwarded-for": "203.0.113.11" },
      // Bufor, a nie napis: napis Playwright zamieniłby w poprawny JSON.
      data: Buffer.from("{to nie jest json"),
    });

    expect(odpowiedz.status()).toBe(400);
  });
});
