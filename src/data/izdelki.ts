export interface Izdelek {
  slug: string;
  naslov: string;
  cena: number;
  slika: string;
  kategorija: string;
  kratek_opis: string;
  barve: string[];
  material?: string;
  mere?: string;
  izpostavljen?: boolean;
  aktiven?: boolean;
  vrstni_red?: number;
  Content: any;
}

const moduli = import.meta.glob('../content/izdelki/*.md', { eager: true }) as Record<string, any>;

export function vsiIzdelki(): Izdelek[] {
  return Object.entries(moduli)
    .map(([pot, m]) => ({
      slug: pot.split('/').pop()!.replace(/\.md$/, ''),
      ...m.frontmatter,
      barve: m.frontmatter.barve ?? [],
      cena: Number(m.frontmatter.cena),
      Content: m.Content,
    }))
    .filter((i) => i.aktiven !== false)
    .sort((a, b) => (a.vrstni_red ?? 99) - (b.vrstni_red ?? 99) || a.naslov.localeCompare(b.naslov, 'sl'));
}

export function kategorije(): string[] {
  return [...new Set(vsiIzdelki().map((i) => i.kategorija).filter(Boolean))];
}

export const evro = (n: number) =>
  new Intl.NumberFormat('sl-SI', { style: 'currency', currency: 'EUR' }).format(n);
