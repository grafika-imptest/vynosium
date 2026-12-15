# Výnosium — web

Konverzní web podle zadání *„Výnosium – zadání pro vývoj webu"* (varianta B).
Návštěvník z kampaně odpoví na pět otázek, zdarma uvidí výsledek, vhodnou cestu
a nabídku projektů Real Luxembourg i Českého Fondu Bydlení, vybere si a nechá
kontakt.

## Spuštění

```bash
npm install
npm run dev            # http://localhost:3000
npm run build && npm start
node scripts/verify-model.mjs   # přejímací kritérium kap. 9.6
```

## Ověření finančního modelu

`scripts/verify-model.mjs` kontroluje, že kalkulačka reprodukuje hodnoty
z kap. 9.6 pro variantu 70 % LTV ve všech čtyřech scénářích. Aktuálně sedí
všechny na 0 Kč rozdílu:

| Ukazatel | Model | Zadání |
|---|---|---|
| Měsíční splátka | 10 378 Kč | 10 378 Kč |
| Měsíční zbytek (1. rok) | +822 Kč | +822 Kč |
| Zůstatek úvěru po 10 letech | 1 546 551 Kč | 1 546 551 Kč |
| Provozní přebytek za 10 let | 226 259 Kč | 226 259 Kč |
| Stálá cena (hlavní) | +407 708 Kč | +407 708 Kč |
| Zátěžový | −235 624 Kč | −235 624 Kč |
| Nepříznivý | +157 284 Kč | +157 284 Kč |
| Příznivý | +981 254 Kč | +981 254 Kč |

Varianta 80 % vychází rovněž podle zadání (vlastní peníze 621 000 Kč,
splátka 11 861 Kč, měsíčně −661 Kč, výsledek +279 000 Kč).

## Kde je konfigurace

Zadání vyžaduje, aby čísla, sazby, texty služeb a obsah nabídky byly mimo kód.
Všechno je v `src/config/`:

| Soubor | Obsah |
|---|---|
| `model.ts` | sazby, LTV varianty, scénáře, horizont, tolerance, „Hypotéky dnes", text financování do 100 % |
| `catalog.ts` | projekty (RL + ČFB), doplňkové služby, texty nabídky |
| `paths.ts` | čtyři investiční cesty — názvy jednotné napříč testem, výsledkem i CRM |
| `questions.ts` | pět otázek a jejich odpovědi |
| `campaigns.ts` | varianty úvodu podle UTM / ID kreativy |
| `site.ts` | značka, provozovatel, kontakty, souhlasy, navigace |
| `proof.ts` | dvojice před/po |
| `faq.ts` | časté otázky |

### Pravidlo prázdných hodnot

Co Výnosium zatím nedodalo, je v konfiguraci `null` a komponenta blok
**vynechá**. Na webu se nikdy nezobrazí zástupný údaj v hranatých závorkách
(přejímací kritérium kap. 14). Týká se to zejména: provozovatele, telefonu,
e-mailu, adresy, důkazů důvěry (`TRUST_FIGURES`) a tabulky „Hypotéky dnes".

## Co ještě není napojené

| Oblast | Stav | Co doplnit |
|---|---|---|
| CRM | Payload podle kap. 10.2 se sestavuje a loguje | `CRM_WEBHOOK_URL`, volitelně `CRM_WEBHOOK_TOKEN` |
| E-mail klientovi | Text podle kap. 10.5 se sestavuje, neodesílá se | `MAIL_FROM` + transport v `src/server/handoff.ts` |
| Úložiště leadů | **V paměti procesu** (`src/server/leadStore.ts`) | Databáze nebo KV — rozhraní souboru je celý kontrakt |
| Měření | Události se posílají do `dataLayer` | ID GTM kontejneru |
| Katalog nabídky | Ukázková data (`CATALOG_IS_DEMO = true`) | Export skutečné nabídky RL a ČFB |
| Logo | Překresleno podle identity v zadání | Oficiální SVG varianty B |

Úložiště leadů v paměti znamená, že osobní odkazy `/vase-nabidka/[token]`
nepřežijí restart serveru a nefungují napříč více instancemi.

## Náhled všech verzí na GitHub Pages

<https://grafika-imptest.github.io/vynosium/> — vlevo dole přepínač verzí,
který vede na stejnou stránku v jiné verzi (u přejmenovaných stránek na
jejich obdobu, jinak na úvod).

| Verze | Adresa | Zdroj v gitu |
|---|---|---|
| 5 · prosinec 2026, „Slunečná“ (Figtree, barevné bloky) | `/vynosium/v5/` | větev `slunecna-2026-12` |
| 4 · prosinec 2026, prémiový směr | `/vynosium/v4/` | větev `premium-2026-12` |
| 3 · prosinec 2026, varianta B | `/vynosium/` | větev `varianta-b-2026-12` |
| 2 · září 2026, po připomínkách | `/vynosium/v2/` | větev `redesign-2026-09` |
| 1 · srpen 2026, první návrh | `/vynosium/v1/` | tag `v1-client-review` |

Publikace (z čisté pracovní kopie — staví se z commitu, ne z rozdělané práce):

```bash
git push origin master:varianta-b-2026-12   # verze 3
git push origin premium-2026-12              # verze 4
git push origin slunecna-2026-12             # verze 5
node tools/publish-versions.mjs            # sestaví a force-pushne gh-pages
node tools/publish-versions.mjs --dry-run  # jen sestaví do .versions-build/site
```

Skript staví každou verzi v dočasném worktree, takže nepřepíše `.next`
běžícího dev serveru. Starší verze cachuje podle commitu, znovu se staví
jen to, co se změnilo. Novou verzi přidáš záznamem do
`tools/versions/versions.json`; přejmenované stránky mezi verzemi páruje
seznam `aliases` tamtéž.

Nová verze se na Pages staví jako **statický náhled** (`VYNOSIUM_STATIC=1`):
formulář projde stejnou cestou jako v ostrém provozu, ale nic neodešle a
říká to; osobní odkaz má jednu pevnou adresu `/vase-nabidka/ukazka/` a
skládá se z odpovědí v prohlížeči. Soubory `page.srv.tsx` / `route.srv.ts`
existují jen v serverovém buildu, `page.pre.tsx` jen v náhledu
(rozlišuje je `pageExtensions` v `next.config.ts`).

## Verze 5 „Slunečná“ — co se liší od verze 4

- Varianta B zadání: Figtree 800 / 700 / 400, barvy Coral, Night, Sun,
  Lavender, Peach na bílém papíře. Žádná zelená ani modrá identita.
- Tokeny v `src/app/globals.css`: jedna škála zaoblení 12 / 20 / 28 / 36 /
  pilulka, stíny jen u plovoucích karet a karty testu, popisky větnými
  písmeny, nadpisy sekcí jako pilulky.
- Úvod: skutečná fotka loftu na broskvové podložce, plovoucí karty s čísly
  modelu (nastavitelné přes kampaň), na mobilu dvě malé karty nad nadpisem.
- Test: dlaždice s ikonami, nic předvybrané, ukazatel postupu, přepočet
  „S hypotékou na 70 % …“ doslovně podle zadání.
- Výsledek podle Ukázky 3: přepínač 70 / 80 %, výsledek za 10 let, měsíční
  zbytek (záporný neutrálně), čtyři scénáře, panel „Chcete to spočítat na
  skutečném bytě?“.
- Výběr (kap. 8): služby jako zaškrtávací dlaždice bez předvýběru; u
  „Chci zajistit financování“ si klient vybere variantu (70 %, 80 %, až
  100 %, zatím nevím) a uvidí text o 100 %. Volba jde do předání
  obchodníkovi (`zajemOFinancovani`) spolu s čísly modelu.
- Katalog, detail, cesty, financování, o nás, děkovná stránka a právní
  stránky převedené do barevných bloků.

- Logo Výnosia překreslené přesně podle Ukázky 1 (poměry dlaždice, slunce
  vycházející za střechou, wordmark Figtree 800); soubory v
  `public/brand/v5/` a ikona webu `src/app/icon.svg`.
- Loga skupin (`public/brand/skupiny/`): oficiální SVG z webů
  real-luxembourg.cz a ceskyfondbydleni.cz, jednobarevně (Noc / bílá), aby
  obě skupiny měly stejnou váhu a web neměl modrou identitu. Před ostrým
  provozem si potvrďte se skupinami, že logo smíte použít, a případně si
  vyžádejte jejich oficiální jednobarevné verze.
- Fotky lidí a práce (`public/photo/v5/`: nájemník, rekonstrukce, předání
  klíčů, konzultace, správa, vybavení, financování) jsou vygenerované
  v Magnificu a na webu označené jako ilustrační. Fotky bytů zůstávají
  skutečné.

Verze 5 je v `tools/versions/versions.json` pod `/vynosium/v5/`.

## Verze 4 — co se liší od verze 3

Stejná logika, výpočty, trasy a formuláře; jiná vizuální vrstva.

- **Plochy:** teplý papír (#F7F3EC) místo bílé, tmavé sekce v barvě Night,
  tenké linky místo pastelových boxů. Proměnné v `globals.css` mají stejná
  jména jako ve verzi 3, mění se jejich hodnoty.
- **Typografie:** dál jen Figtree, ale velké nadpisy v řezu 500 místo 800
  (800 zůstává jen ve slovní značce loga).
- **Barvy značky:** korálová jen pro akci, slunečná jen pro desetiletý
  výsledek. Odchylka od povinné varianty B — rozhodnutí klienta.
- **Kalkulačka:** řádkové volby s čísly (klávesy 1–5), stopa odpovědí
  s návratem na libovolnou otázku, živý přepočet na cenu bytu.
- **Výsledek:** přehled podmínek v pořadí celková investice → měsíční
  cash flow → financování → nájem → náklady → dlouhodobý vývoj. Graf
  vývoje počítá `src/lib/model/path.ts` (výsledek při prodeji na konci
  každého roku); `verify-model.mjs` ověřuje, že rok 10 se rovná výsledku
  modelu pro všechny scénáře a obě varianty financování.
- **Fotky:** `tools/prepare-photos-v4.mjs` připraví zmenšené kopie do
  `public/photo/v4/`. Vizualizace a ilustrační fotky cest jsou označené.
- **Pohyb:** `src/components/motion/` — odhalování při scrollu, jemný
  parallax, dopočítávání čísel; vše respektuje `prefers-reduced-motion`.

## Nasazení do ostrého provozu

GitHub Pages slouží jen k náhledu. Ostrý web potřebuje server:

- kap. 10.3: úspěch se zobrazí až po přijetí a uložení na serveru, fronta při výpadku CRM,
- kap. 3: `/vase-nabidka/[token]` obnovuje výsledek z náhodného tokenu, který sám nic nenese,
- kap. 3: osobní výsledek se neindexuje (hlavičkou).

Web proto běží jako běžná Next.js aplikace a potřebuje Node runtime
(Vercel, kontejner, VPS).

## Fotografie

Fotografie jsou skutečné realizace převzaté z předchozího návrhu
(repozitář `vynosium2`). Webové velikosti jsou v `public/photo`, originály
zůstávají ve `vynosium2` a nejsou zde duplikovány.

Fotografie nejsou spárované s konkrétními byty v katalogu — katalog je
ukázkový. Po dodání skutečné nabídky je potřeba přiřadit fotografie
k reálným záznamům.

## Struktura cest

```
/test                      úvod + pět otázek (cíl kampaní; / sem přesměrovává)
/vase-cesta                výsledek, financování, nabídka, výběr, formulář   [noindex]
/nabidka                   katalog s filtry
/nabidka/[nazev]           detail projektu
/vase-nabidka/[token]      osobní odkaz z e-mailu                            [noindex]
/dekujeme                  poděkování                                        [noindex]
/jak-to-funguje  /o-vynosiu  /investicni-cesty  /financovani
/pasivni-prijem  /zhodnotit-byt  /zhodnoceni-kapitalu  /budovani-majetku
/ochrana-udaju  /cookies  /podminky  /provozovatel
```

## Kampaně

Úvod se přepíná bez zásahu do kódu parametrem `?kreativa=` nebo podle
`utm_campaign` / `utm_content`. Varianty jsou v `src/config/campaigns.ts`
(`zhodnotit-byt`, `pasivni-prijem`, výchozí). Plovoucí čísla v úvodu se
počítají z modelu, takže nemohou odporovat kalkulačce; varianta je může
přepsat.

UTM parametry se ukládají do stavu návštěvy a předávají do CRM. Do URL,
měřicích značek ani reklamních systémů se neposílají částky, telefon ani
e-mail — hlídá to i `src/lib/analytics.ts`.
