# Spletna trgovina za 3D tiske: navodila

Stran je zgrajena z **Astro** (hitra statična stran), gostuje brezplačno na **Netlify**, plačila s kartico in PayPal gredo prek **Stripe**, izdelke in besedila pa urejaš v brskalniku na **/admin** (Sveltia CMS). Mesečnine ni; Stripe zaračuna le provizijo od vsake spletne prodaje.

## Kaj je na strani

| Stran | Kaj dela |
|---|---|
| `/` | Domača stran z izpostavljenimi izdelki |
| `/izdelki` | Katalog s filtrom po kategorijah |
| `/izdelki/<ime>` | Stran izdelka z izbiro barve in količine |
| `/po-meri` | Povpraševanje po meri z nalaganjem datoteke (STL, 3MF, OBJ, STEP, slika, PDF do 8 MB) |
| `/kosarica` | Košarica in blagajna: kartica/PayPal (Stripe) ali po povzetju |
| `/o-nas`, `/pogoji`, `/zasebnost` | Kontakt in pravne strani (predlogi, dopolni jih!) |
| `/admin` | Urejanje izdelkov, besedil, poštnine, kontaktov |

## Objava (enkratna nastavitev, ~30 minut)

### 1. GitHub
1. Ustvari brezplačen račun na https://github.com.
2. Ustvari nov repozitorij (npr. `trgovina-3d`, lahko zaseben) in vanj naloži vse datoteke iz te mape.
3. Repozitorij je že nastavljen: `trgovina-3d-print/admin`.

### 2. Netlify (gostovanje)
1. Na https://app.netlify.com se prijavi z GitHub računom.
2. **Add new site → Import an existing project → GitHub** in izberi repozitorij. Nastavitve gradnje se preberejo same iz `netlify.toml`.
3. **Pomembno:** novi projekti na Netlify so privzeto zasebni (kupci vidijo »This site is private«). Klikni **Make public** ali pojdi v **Project configuration → General → Visitor access → Project visibility** in izberi **Public**.
4. Po objavi dobiš naslov, npr. `ime.netlify.app`. Lastno domeno (npr. `.si`) lahko dodaš pozneje v **Domain management**.
5. **Obrazci:** v **Forms** omogoči zaznavanje obrazcev (Enable form detection) in ponovno objavi stran. Nato v **Forms → Form notifications** dodaj e-poštno obvestilo za obrazca `narocilo` in `po-meri`, da ti vsako naročilo in povpraševanje pride na e-pošto (datoteke iz povpraševanj so priložene kot povezava).

### 3. Stripe (kartica in PayPal)
1. Ustvari račun na https://dashboard.stripe.com in izpolni podatke o dejavnosti (za izplačila potrebuješ registrirano dejavnost, npr. s.p.).
2. V **Settings → Payment methods** vklopi **Cards**, **PayPal** ter po želji **Apple Pay / Google Pay**.
3. V **Developers → API keys** kopiraj **Secret key** (`sk_live_...`, za preizkus `sk_test_...`).
4. V Netlify: **Site configuration → Environment variables → Add** z imenom `STRIPE_SECRET_KEY` in vrednostjo ključa. Ponovno objavi stran (Deploys → Trigger deploy).
5. Plačana naročila vidiš v Stripe nadzorni plošči (**Payments**), skupaj s številko naročila. Podatki za dostavo pridejo tudi v obrazcu `narocilo` na Netlify.

Za preizkus uporabi testni ključ in testno kartico `4242 4242 4242 4242` (poljuben datum v prihodnosti in CVC).

### 4. Urejevalnik (/admin)
1. V Netlify: **Site configuration → Access & security → OAuth → Install provider → GitHub**. Potrebuješ GitHub OAuth App (GitHub → Settings → Developer settings → OAuth Apps → New), kjer za *Authorization callback URL* vpišeš `https://api.netlify.com/auth/done`; Client ID in Secret prilepiš v Netlify.
2. Odpri `https://tvoja-stran.netlify.app/admin` in se prijavi z GitHub.
3. Hitra alternativa brez OAuth: na prijavni strani izberi prijavo z žetonom (Personal Access Token) in sledi povezavi za ustvarjanje žetona.

## Vsakodnevno urejanje
- **Nov izdelek:** /admin → Izdelki → Nov. Vpiši ime, ceno, naloži sliko, izberi kategorijo in barve. Ob shranjevanju se stran sama posodobi v 1–2 minutah.
- **Skrij izdelek:** izklopi "Viden v trgovini".
- **Domača stran:** izklopi/vklopi "Prikaži na domači strani".
- **Poštnina, povzetje, kontakt:** /admin → Vsebina strani → Nastavitve trgovine.
- **Nove kategorije:** dodaš jih v `public/admin/config.yml` pod `kategorija → options` (ali mi povej in jih dodam).

## Kako potekajo naročila
- **Po povzetju:** kupec odda naročilo → dobiš e-pošto iz Netlify z vsemi podatki in izdelki → natisneš in pošlješ s povzetjem (npr. Pošta Slovenije, GLS).
- **Kartica/PayPal:** kupec odda naročilo (dobiš e-pošto) → plača na Stripe → plačilo vidiš v Stripe. Če plačila v Stripe ni, kupec ni dokončal plačila.
- **Po meri:** dobiš e-pošto z opisom in datoteko → kupcu odgovoriš s ponudbo. Za plačilo mu lahko pošlješ Stripe *Payment Link* (Stripe → Payment Links) ali se dogovorita za povzetje.

## Lokalno delo (neobvezno)
```
npm install
npm run dev     # http://localhost:4321
```

## Pred začetkom prodaje
- Dopolni **Pogoje poslovanja** in **Varstvo osebnih podatkov** (podatki o dejavnosti, davčna številka).
- Zamenjaj ime trgovine, e-pošto in telefon v nastavitvah.
- Zamenjaj vzorčne slike s fotografijami svojih izdelkov.
- Za prodajo potrebuješ registrirano dejavnost in izdajo računov (davčna blagajna) v skladu s slovensko zakonodajo.
