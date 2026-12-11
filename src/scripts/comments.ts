/** Chargement à la demande de Giscus (aucune requête vers giscus.app avant le clic). */
const section = document.querySelector<HTMLElement>('[data-comments]');
const button = section?.querySelector<HTMLButtonElement>('[data-comments-load]');
const host = section?.querySelector<HTMLElement>('[data-comments-host]');

const giscusTheme = () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

if (section && button && host) {
  button.addEventListener('click', () => {
    const d = section.dataset;
    const script = document.createElement('script');
    script.src = 'https://giscus.app/client.js';
    script.async = true;
    script.crossOrigin = 'anonymous';
    const attrs: Record<string, string> = {
      'data-repo': d.repo ?? '',
      'data-repo-id': d.repoId ?? '',
      'data-category': d.category ?? '',
      'data-category-id': d.categoryId ?? '',
      'data-mapping': 'pathname',
      'data-strict': '1',
      'data-reactions-enabled': d.reactions ?? '1',
      'data-emit-metadata': '0',
      'data-input-position': 'top',
      'data-theme': giscusTheme(),
      'data-lang': 'fr',
      'data-loading': 'lazy',
    };
    for (const [k, v] of Object.entries(attrs)) script.setAttribute(k, v);
    host.append(script);
    button.hidden = true;
  });

  // Suit le thème du site une fois Giscus chargé
  document.addEventListener('themechange', () => {
    const frame = host.querySelector<HTMLIFrameElement>('iframe.giscus-frame');
    frame?.contentWindow?.postMessage(
      { giscus: { setConfig: { theme: giscusTheme() } } },
      'https://giscus.app',
    );
  });
}
export {};
