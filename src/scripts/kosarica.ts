export interface Postavka {
  slug: string;
  naslov: string;
  cena: number;
  slika: string;
  barva: string;
  kolicina: number;
}

const KLJUC = 'kosarica-v1';

export function preberi(): Postavka[] {
  try {
    return JSON.parse(localStorage.getItem(KLJUC) || '[]');
  } catch {
    return [];
  }
}

export function shrani(postavke: Postavka[]) {
  localStorage.setItem(KLJUC, JSON.stringify(postavke));
  posodobiStevec();
  window.dispatchEvent(new CustomEvent('kosarica'));
}

export function dodaj(p: Postavka) {
  const vse = preberi();
  const obstojeca = vse.find((x) => x.slug === p.slug && x.barva === p.barva);
  if (obstojeca) obstojeca.kolicina = Math.min(99, obstojeca.kolicina + p.kolicina);
  else vse.push(p);
  shrani(vse);
}

export function nastaviKolicino(i: number, kolicina: number) {
  const vse = preberi();
  if (!vse[i]) return;
  if (kolicina <= 0) vse.splice(i, 1);
  else vse[i].kolicina = Math.min(99, kolicina);
  shrani(vse);
}

export function izprazni() {
  shrani([]);
}

export function posodobiStevec() {
  const n = preberi().reduce((s, p) => s + p.kolicina, 0);
  document.querySelectorAll<HTMLElement>('[data-stevec]').forEach((el) => {
    el.textContent = String(n);
    el.hidden = n === 0;
  });
}

export function obvesti(sporocilo: string) {
  const el = document.getElementById('obvestilo');
  if (!el) return;
  el.textContent = sporocilo;
  el.classList.add('viden');
  clearTimeout((el as any)._t);
  (el as any)._t = setTimeout(() => el.classList.remove('viden'), 2600);
}

export const evro = (n: number) =>
  new Intl.NumberFormat('sl-SI', { style: 'currency', currency: 'EUR' }).format(n);
