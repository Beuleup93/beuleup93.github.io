/** Met en évidence la section courante dans la table des matières. */
const links = [...document.querySelectorAll<HTMLAnchorElement>('.toc a[href^="#"]')];
const map = new Map<string, HTMLAnchorElement[]>();
for (const a of links) {
  const id = decodeURIComponent(a.hash.slice(1));
  map.set(id, [...(map.get(id) ?? []), a]);
}
const headings = [...map.keys()]
  .map((id) => document.getElementById(id))
  .filter((h): h is HTMLElement => !!h);

if (headings.length && 'IntersectionObserver' in window) {
  const visible = new Set<string>();
  const set = (id: string | undefined) => {
    for (const a of links) a.removeAttribute('aria-current');
    if (id) for (const a of map.get(id) ?? []) a.setAttribute('aria-current', 'true');
  };
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target.id);
        else visible.delete(e.target.id);
      }
      const first = headings.find((h) => visible.has(h.id));
      if (first) set(first.id);
    },
    { rootMargin: '-80px 0px -65% 0px' },
  );
  headings.forEach((h) => io.observe(h));
}
export {};
