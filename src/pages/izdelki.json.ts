// Cenik za strežniško preverjanje cen ob plačilu (ne ureja se ročno).
import { vsiIzdelki } from '../data/izdelki';
import nastavitve from '../data/nastavitve.json';

export function GET() {
  const izdelki = Object.fromEntries(
    vsiIzdelki().map((i) => [i.slug, { naslov: i.naslov, cena: i.cena, barve: i.barve }])
  );
  return new Response(
    JSON.stringify({
      izdelki,
      postnina: nastavitve.postnina,
      brezplacna_postnina_nad: nastavitve.brezplacna_postnina_nad,
      doplacilo_povzetje: nastavitve.doplacilo_povzetje,
    }),
    { headers: { 'Content-Type': 'application/json' } }
  );
}
