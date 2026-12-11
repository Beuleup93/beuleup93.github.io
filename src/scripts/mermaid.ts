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
      theme: 'base',
      themeVariables: dark
        ? {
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
      flowchart: { useMaxWidth: true, htmlLabels: true, padding: 12 },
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
