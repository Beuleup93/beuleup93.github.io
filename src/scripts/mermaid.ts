/** Rendu Mermaid à la demande : la bibliothèque n'est chargée que si la page contient un diagramme. */
const blocks = [...document.querySelectorAll<HTMLElement>('pre > code.language-mermaid')];

if (blocks.length) {
  const sources = new Map<HTMLElement, string>();
  const hosts: HTMLElement[] = [];
  for (const pre of blocks) {
    const host = document.createElement('div');
    host.className = 'mermaid-block';
    host.setAttribute('role', 'img');
    host.setAttribute('aria-label', 'Diagramme (voir la description dans le texte)');
    sources.set(host, pre.textContent ?? '');
    pre.closest('pre')?.replaceWith(host);
    hosts.push(host);
  }

  const { default: mermaid } = await import('mermaid');
  let n = 0;
  const render = async () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: dark ? 'dark' : 'neutral',
      fontFamily: 'inherit',
    });
    for (const host of hosts) {
      try {
        const { svg } = await mermaid.render(`mmd-${n++}`, sources.get(host) ?? '');
        host.innerHTML = svg;
      } catch (err) {
        host.textContent = 'Erreur de rendu du diagramme.';
        console.error(err);
      }
    }
  };
  await render();
  document.addEventListener('themechange', render);
}
export {};
