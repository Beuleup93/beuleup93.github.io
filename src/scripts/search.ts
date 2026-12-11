/** Recherche plein texte côté client avec l'API JavaScript de Pagefind (index généré au build). */
interface PagefindResultData {
  url: string;
  excerpt: string;
  meta: { title?: string };
  filters?: Record<string, string[]>;
}
interface PagefindSearch {
  results: { id: string; data: () => Promise<PagefindResultData> }[];
}
interface Pagefind {
  init: () => Promise<void>;
  search: (q: string, o?: { filters?: Record<string, string> }) => Promise<PagefindSearch>;
}

const root = document.querySelector<HTMLElement>('[data-search]')!;
const base = root.dataset.base ?? '/';
const input = root.querySelector<HTMLInputElement>('#q')!;
const statusEl = root.querySelector<HTMLElement>('#status')!;
const list = root.querySelector<HTMLOListElement>('#results')!;
const filters = root.querySelector<HTMLFieldSetElement>('[data-filters]')!;

let pagefind: Pagefind | undefined;
async function load(): Promise<Pagefind | undefined> {
  if (pagefind) return pagefind;
  try {
    const url = `${base}pagefind/pagefind.js`;
    pagefind = (await import(/* @vite-ignore */ url)) as Pagefind;
    await pagefind.init();
    filters.hidden = false;
    return pagefind;
  } catch {
    statusEl.textContent =
      'L’index de recherche est introuvable. Il est généré lors du build (npm run build).';
    return undefined;
  }
}

const category = () => root.querySelector<HTMLInputElement>('input[name="c"]:checked')?.value ?? '';
let seq = 0;

async function run() {
  const q = input.value.trim();
  const c = category();
  const url = new URL(location.href);
  if (q) url.searchParams.set('q', q);
  else url.searchParams.delete('q');
  if (c) url.searchParams.set('c', c);
  else url.searchParams.delete('c');
  history.replaceState(null, '', url);

  list.replaceChildren();
  if (!q) {
    statusEl.textContent = '';
    return;
  }
  const pf = await load();
  if (!pf) return;
  const mine = ++seq;
  const search = await pf.search(q, c ? { filters: { thematique: c } } : undefined);
  if (mine !== seq) return;
  const items = await Promise.all(search.results.slice(0, 20).map((r) => r.data()));
  if (mine !== seq) return;

  statusEl.textContent = items.length
    ? `${search.results.length} résultat${search.results.length > 1 ? 's' : ''}${items.length < search.results.length ? ' (20 premiers affichés)' : ''}`
    : 'Aucun résultat. Essayez d’autres mots-clés ou retirez le filtre.';

  for (const d of items) {
    const li = document.createElement('li');
    li.className = 'card search-result';
    const h = document.createElement('h2');
    h.className = 'text-lg font-bold';
    const a = document.createElement('a');
    a.className = 'card-link';
    a.href = d.url;
    a.textContent = d.meta.title ?? d.url;
    h.append(a);
    const p = document.createElement('p');
    p.className = 'text-muted text-[0.9375rem]';
    // L'extrait Pagefind ne contient que des balises <mark> : on le reconstruit sans innerHTML
    const parts = d.excerpt.split(/(<mark>.*?<\/mark>)/g);
    for (const part of parts) {
      const m = /^<mark>(.*)<\/mark>$/.exec(part);
      if (m) {
        const mark = document.createElement('mark');
        mark.textContent = decode(m[1] ?? '');
        p.append(mark);
      } else p.append(decode(part));
    }
    li.append(h, p);
    list.append(li);
  }
}

const decode = (s: string) => {
  const t = document.createElement('textarea');
  t.innerHTML = s;
  return t.value;
};

let timer: number | undefined;
input.addEventListener('input', () => {
  clearTimeout(timer);
  timer = window.setTimeout(run, 150);
});
root.addEventListener('change', (e) => {
  if ((e.target as HTMLElement).matches('input[name="c"]')) void run();
});

// État initial depuis l'URL
const params = new URLSearchParams(location.search);
input.value = params.get('q') ?? '';
const initialC = params.get('c');
if (initialC) {
  const radio = [...root.querySelectorAll<HTMLInputElement>('input[name="c"]')].find(
    (r) => r.value === initialC,
  );
  if (radio) radio.checked = true;
}
void load();
if (input.value) void run();
export {};
