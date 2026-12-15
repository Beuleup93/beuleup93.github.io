/**
 * Vues et notes en étoiles, via le Worker du dossier `worker/`.
 * Aucune donnée personnelle envoyée : seulement le slug de l'article et la note.
 * La note choisie est mémorisée dans le navigateur (localStorage).
 * Une vue est comptée au plus une fois par jour et par navigateur, et jamais pour les robots
 * ni pour le propriétaire du blog (visiter une page avec `?proprietaire=1` l'active dans ce navigateur,
 * `?proprietaire=0` le désactive ; rien n'est envoyé au serveur).
 */
interface Stats {
  views: number;
  count: number;
  average: number;
}

const root = document.querySelector<HTMLElement>('[data-engagement]');

if (root) {
  const { endpoint = '', slug = '' } = root.dataset;
  const api = endpoint.replace(/\/$/, '');
  const summary = root.querySelector<HTMLElement>('[data-rating-summary]');
  const viewsEl = root.querySelector<HTMLElement>('[data-views]');
  const inputs = [...root.querySelectorAll<HTMLInputElement>('input[name="rating"]')];
  const ratingKey = `rating:${slug}`;
  const viewKey = `viewed:${slug}`;
  const nf = new Intl.NumberFormat('fr-FR');

  const readRating = (): number | null => {
    try {
      const v = Number(localStorage.getItem(ratingKey));
      return v >= 1 && v <= 5 ? v : null;
    } catch {
      return null;
    }
  };

  const paintStars = (value: number | null) => {
    root.dataset.value = String(value ?? 0);
    inputs.forEach((i) => (i.checked = Number(i.value) === value));
  };

  const render = (s: Stats) => {
    if (summary) {
      const mine = readRating();
      const base =
        s.count > 0
          ? `${s.average.toLocaleString('fr-FR')} / 5 · ${nf.format(s.count)} note${s.count > 1 ? 's' : ''}`
          : 'Pas encore de note : soyez le premier.';
      summary.textContent = mine ? `${base} (votre note : ${mine})` : base;
    }
    if (viewsEl) viewsEl.textContent = `${nf.format(s.views)} vue${s.views > 1 ? 's' : ''}`;
  };

  const call = async (path: string, body?: unknown): Promise<Stats> => {
    const res = await fetch(`${api}${path}`, {
      method: body ? 'POST' : 'GET',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw new Error(String(res.status));
    return (await res.json()) as Stats;
  };

  const fail = () => {
    if (summary) summary.textContent = 'Notes indisponibles pour le moment.';
  };

  paintStars(readRating());

  const today = new Date().toISOString().slice(0, 10);
  const OWNER_KEY = 'zale-proprietaire';

  const isOwner = (): boolean => {
    try {
      const flag = new URLSearchParams(location.search).get('proprietaire');
      if (flag === '1') localStorage.setItem(OWNER_KEY, '1');
      if (flag === '0') localStorage.removeItem(OWNER_KEY);
      return localStorage.getItem(OWNER_KEY) === '1';
    } catch {
      return false;
    }
  };

  const isBot = (): boolean =>
    navigator.webdriver === true ||
    /bot|crawl|spider|headless|lighthouse/i.test(navigator.userAgent);

  const alreadyViewed = (() => {
    try {
      return localStorage.getItem(viewKey) === today;
    } catch {
      return false;
    }
  })();

  const owner = isOwner(); // toujours évalué : lit aussi le paramètre ?proprietaire
  const countView = !alreadyViewed && !owner && !isBot();

  const first = countView
    ? call('/view', { slug }).then((s) => {
        try {
          localStorage.setItem(viewKey, today);
        } catch {
          /* stockage indisponible : la vue sera recomptée, sans gravité */
        }
        return s;
      })
    : call(`/stats?slug=${encodeURIComponent(slug)}`);
  first.then(render).catch(fail);

  inputs.forEach((input) =>
    input.addEventListener('change', () => {
      const value = Number(input.value);
      const previous = readRating();
      paintStars(value);
      call('/rate', { slug, value, previous })
        .then((s) => {
          try {
            localStorage.setItem(ratingKey, String(value));
          } catch {
            /* ignoré */
          }
          render(s);
        })
        .catch(() => {
          paintStars(previous);
          if (summary)
            summary.textContent = 'Votre note n’a pas pu être enregistrée. Réessayez plus tard.';
        });
    }),
  );
}

export {};
