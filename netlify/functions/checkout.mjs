// Ustvari Stripe Checkout sejo (kartica, PayPal, Apple/Google Pay).
// Cene vedno preverimo na strežniku iz objavljenega cenika, ne iz brskalnika.
import Stripe from 'stripe';

const odgovor = (status, telo) =>
  new Response(JSON.stringify(telo), { status, headers: { 'Content-Type': 'application/json' } });

const centi = (eur) => Math.round(Number(eur) * 100);

export default async (req) => {
  if (req.method !== 'POST') return odgovor(405, { napaka: 'Napačna metoda.' });
  if (!process.env.STRIPE_SECRET_KEY) {
    return odgovor(500, { napaka: 'Spletno plačilo še ni nastavljeno. Izberi plačilo po povzetju.' });
  }

  let vhod;
  try {
    vhod = await req.json();
  } catch {
    return odgovor(400, { napaka: 'Neveljavna zahteva.' });
  }

  const izvor = new URL(req.url).origin;
  const cenik = await fetch(`${izvor}/izdelki.json`).then((r) => r.json());

  const postavke = Array.isArray(vhod.postavke) ? vhod.postavke.slice(0, 50) : [];
  const line_items = [];
  let vmesna = 0;
  for (const p of postavke) {
    const izdelek = cenik.izdelki[p.slug];
    const kolicina = Math.max(1, Math.min(99, parseInt(p.kolicina) || 1));
    if (!izdelek) return odgovor(400, { napaka: 'Izdelek v košarici ne obstaja več. Osveži košarico.' });
    const barva = izdelek.barve?.includes(p.barva) ? p.barva : '';
    vmesna += izdelek.cena * kolicina;
    line_items.push({
      quantity: kolicina,
      price_data: {
        currency: 'eur',
        unit_amount: centi(izdelek.cena),
        product_data: { name: barva ? `${izdelek.naslov} (${barva})` : izdelek.naslov },
      },
    });
  }
  if (!line_items.length) return odgovor(400, { napaka: 'Košarica je prazna.' });

  const brezplacna = cenik.brezplacna_postnina_nad > 0 && vmesna >= cenik.brezplacna_postnina_nad;
  const st = String(vhod.st_narocila || '').slice(0, 40);

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  try {
    const seja = await stripe.checkout.sessions.create({
      mode: 'payment',
      locale: 'sl',
      line_items,
      customer_email: typeof vhod.email === 'string' && vhod.email.includes('@') ? vhod.email : undefined,
      shipping_options: [
        {
          shipping_rate_data: {
            display_name: brezplacna ? 'Brezplačna poštnina' : 'Poštnina',
            type: 'fixed_amount',
            fixed_amount: { amount: brezplacna ? 0 : centi(cenik.postnina), currency: 'eur' },
          },
        },
      ],
      client_reference_id: st || undefined,
      metadata: { st_narocila: st },
      payment_intent_data: { description: `Naročilo ${st}`, metadata: { st_narocila: st } },
      success_url: `${izvor}/hvala?nacin=kartica&st=${encodeURIComponent(st)}`,
      cancel_url: `${izvor}/kosarica`,
    });
    return odgovor(200, { url: seja.url });
  } catch (e) {
    console.error(e);
    return odgovor(500, { napaka: 'Plačila ni bilo mogoče začeti. Poskusi znova ali izberi povzetje.' });
  }
};
