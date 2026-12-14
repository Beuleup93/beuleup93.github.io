/**
 * Rendu Mermaid à la demande : la bibliothèque n'est chargée que si la page contient un diagramme,
 * et seulement quand un diagramme approche de l'écran (le chargement initial reste léger).
 */
const blocks = [...document.querySelectorAll<HTMLElement>('pre > code.language-mermaid')];

if (blocks.length) {
  const sources = new Map<HTMLElement, string>();
  const hosts: HTMLElement[] = [];
  for (const pre of blocks) {
    const host = document.createElement('div');
    host.className = 'mermaid-block';
    host.setAttribute('role', 'img');
    host.tabIndex = 0; // défilement horizontal possible au clavier
    host.setAttribute('aria-label', 'Diagramme (voir la description dans le texte)');
    host.style.minHeight = '8rem'; // réserve la place : évite un saut de mise en page au rendu
    sources.set(host, pre.textContent ?? '');
    pre.closest('pre')?.replaceWith(host);
    hosts.push(host);
  }

  let n = 0;
  let mermaid: (typeof import('mermaid'))['default'];

  /**
   * Recadre le SVG sur son contenu réel. Le `viewBox` calculé par Mermaid dépend de la mesure
   * du texte, qui varie selon le navigateur et la police : on le recalcule donc ici pour ne
   * jamais rogner le schéma ni laisser de vide autour.
   */
  const fit = (svg: SVGSVGElement | null) => {
    if (!svg) return;
    const bb = svg.getBBox();
    if (!bb.width || !bb.height) return;
    const m = 12;
    const w = Math.ceil(bb.width + 2 * m);
    const h = Math.ceil(bb.height + 2 * m);
    svg.setAttribute('viewBox', `${Math.floor(bb.x - m)} ${Math.floor(bb.y - m)} ${w} ${h}`);
    svg.setAttribute('width', String(w));
    svg.setAttribute('height', String(h));
    // Réduit pour tenir dans la colonne, mais pas sous 50 % de la taille naturelle :
    // au-delà, le bloc défile horizontalement plutôt que de rendre le texte illisible.
    svg.style.width = '100%';
    svg.style.maxWidth = `${w}px`;
    svg.style.minWidth = `${Math.round(w * 0.5)}px`;
    svg.style.height = 'auto';
  };
  const render = async () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: 'base',
      themeVariables: dark
        ? {
            fontSize: '14px',
            background: '#11151d',
            primaryColor: '#161b26',
            primaryTextColor: '#eef1f7',
            primaryBorderColor: '#5a6479',
            lineColor: '#9ba3b6',
            secondaryColor: '#161b26',
            tertiaryColor: '#11151d',
            edgeLabelBackground: '#11151d',
          }
        : {
            fontSize: '14px',
            background: '#ffffff',
            primaryColor: '#f3f3ee',
            primaryTextColor: '#0b0e14',
            primaryBorderColor: '#8d93a0',
            lineColor: '#4d5566',
            secondaryColor: '#f3f3ee',
            tertiaryColor: '#ffffff',
            edgeLabelBackground: '#ffffff',
          },
      fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif',
      // Libellés en SVG pur (et non en HTML/foreignObject) : mesure du texte fiable sur tous les navigateurs
      htmlLabels: false,
      flowchart: {
        useMaxWidth: true,
        htmlLabels: false,
        padding: 8,
        nodeSpacing: 32,
        rankSpacing: 36,
      },
    });
    for (const host of hosts) {
      try {
        const { svg } = await mermaid.render(`mmd-${n++}`, sources.get(host) ?? '');
        host.innerHTML = svg;
        fit(host.querySelector('svg'));
      } catch (err) {
        host.textContent = 'Erreur de rendu du diagramme.';
        console.error(err);
      }
    }
  };
  let started = false;
  const start = async () => {
    if (started) return;
    started = true;
    ({ default: mermaid } = await import('mermaid'));
    await document.fonts?.ready; // mesures faites avec les polices réellement chargées
    await render();
    for (const host of hosts) host.style.minHeight = '';
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          void start();
        }
      },
      { rootMargin: '800px 0px' },
    );
    hosts.forEach((h) => io.observe(h));
  } else {
    await start();
  }
  document.addEventListener('themechange', () => {
    if (started) void render();
  });
}
export {};
