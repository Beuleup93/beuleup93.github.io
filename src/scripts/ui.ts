/** JS global minimal : menu, sous-menu, thème, bouton « Copier ». */

const root = document.documentElement;
const $ = <T extends HTMLElement>(sel: string, ctx: ParentNode = document) =>
  ctx.querySelector<T>(sel);

/* ---------- Disclosure générique (menu burger, sous-menu Thématiques) ---------- */
function setOpen(toggle: HTMLElement, panel: HTMLElement, open: boolean) {
  toggle.setAttribute('aria-expanded', String(open));
  panel.dataset.open = String(open);
}

const menuToggle = $<HTMLButtonElement>('[data-menu-toggle]');
const menu = $('[data-menu]');
const subToggle = $<HTMLButtonElement>('[data-submenu-toggle]');
const sub = $('[data-submenu]');
const desktop = matchMedia('(min-width: 64rem)');

if (menuToggle && menu) {
  menuToggle.addEventListener('click', () =>
    setOpen(menuToggle, menu, menuToggle.getAttribute('aria-expanded') !== 'true'),
  );
}
if (subToggle && sub) {
  subToggle.addEventListener('click', () =>
    setOpen(subToggle, sub, subToggle.getAttribute('aria-expanded') !== 'true'),
  );
}

function closeAll(returnFocus = false) {
  if (subToggle && sub && subToggle.getAttribute('aria-expanded') === 'true') {
    setOpen(subToggle, sub, false);
    if (returnFocus) subToggle.focus();
  }
  if (
    menuToggle &&
    menu &&
    menuToggle.getAttribute('aria-expanded') === 'true' &&
    !desktop.matches
  ) {
    setOpen(menuToggle, menu, false);
    if (returnFocus) menuToggle.focus();
  }
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeAll(true);
});
document.addEventListener('click', (e) => {
  const t = e.target as Node;
  // Sous-menu desktop : fermeture au clic extérieur
  if (desktop.matches && subToggle && sub && !subToggle.parentElement?.contains(t)) closeAll();
  // Menu mobile : fermeture au clic hors de l'en-tête
  if (!desktop.matches && menu && menuToggle && !menu.contains(t) && !menuToggle.contains(t))
    closeAll();
});
document.addEventListener('focusin', (e) => {
  if (desktop.matches && subToggle && sub && !subToggle.parentElement?.contains(e.target as Node))
    setOpen(subToggle, sub, false);
});
desktop.addEventListener('change', () => {
  if (menuToggle && menu) setOpen(menuToggle, menu, false);
  if (subToggle && sub) setOpen(subToggle, sub, false);
});

/* ---------- Thème ---------- */
const themeBtn = $<HTMLButtonElement>('[data-theme-toggle]');
const syncThemeBtn = () =>
  themeBtn?.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
syncThemeBtn();
themeBtn?.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try {
    localStorage.setItem('theme', next);
  } catch {
    /* stockage indisponible : le choix ne sera pas mémorisé */
  }
  syncThemeBtn();
  document.dispatchEvent(new CustomEvent('themechange', { detail: next }));
});
// Suit le thème système tant que l'utilisateur n'a rien choisi
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
  let stored: string | null = null;
  try {
    stored = localStorage.getItem('theme');
  } catch {
    /* ignore */
  }
  if (stored === 'light' || stored === 'dark') return;
  root.dataset.theme = e.matches ? 'dark' : 'light';
  syncThemeBtn();
  document.dispatchEvent(new CustomEvent('themechange', { detail: root.dataset.theme }));
});

/* ---------- Bouton « Copier » ---------- */
document.querySelectorAll<HTMLButtonElement>('button[data-copy]').forEach((btn) => {
  btn.hidden = false;
  const label = btn.querySelector('.label');
  btn.setAttribute('aria-label', 'Copier le code');
  btn.addEventListener('click', async () => {
    const code = btn.closest('.code-block')?.querySelector('pre')?.innerText ?? '';
    try {
      await navigator.clipboard.writeText(code.replace(/\n$/, ''));
      if (label) label.textContent = 'Copié !';
      btn.setAttribute('aria-label', 'Code copié');
    } catch {
      if (label) label.textContent = 'Échec';
    }
    setTimeout(() => {
      if (label) label.textContent = 'Copier';
      btn.setAttribute('aria-label', 'Copier le code');
    }, 2000);
  });
});
// Annonce discrète pour les lecteurs d'écran
const live = document.createElement('div');
live.setAttribute('role', 'status');
live.className = 'sr-only';
document.body.append(live);
document.addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest('button[data-copy]');
  if (btn) {
    live.textContent = '';
    setTimeout(() => (live.textContent = 'Code copié dans le presse-papiers'), 50);
  }
});
export {};
