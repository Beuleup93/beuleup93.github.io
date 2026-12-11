/**
 * Plugin hast pour Sätteri (le processeur Markdown d'Astro 7), sans dépendance supplémentaire :
 *  - enveloppe les tableaux dans un conteneur à défilement horizontal interne ;
 *  - enveloppe les blocs de code dans un conteneur portant le bouton « Copier »
 *    (masqué tant que le JS n'est pas chargé).
 * Les blocs mermaid sont laissés intacts : ils sont rendus côté client, à la demande.
 */
import { defineHastPlugin } from 'satteri';

const TABLE_WRAP =
  '<div class="table-wrap" tabindex="0" role="region" aria-label="Tableau défilable"></div>';

const CODE_WRAP =
  '<div class="code-block"><button type="button" class="copy-btn" hidden data-copy>' +
  '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
  '<rect x="9" y="9" width="11" height="11" rx="2"></rect><path d="M5 15V6a2 2 0 0 1 2-2h9"></path></svg>' +
  '<span class="label">Copier</span></button></div>';

export const hastEnhance = defineHastPlugin({
  name: 'blog-enhance',
  element: {
    filter: ['pre', 'table'],
    visit(node, ctx) {
      if (node.tagName === 'table') {
        ctx.wrapNode(node, { raw: TABLE_WRAP });
        return;
      }
      const isMermaid = node.children.some(
        (c) =>
          c.type === 'element' &&
          Array.isArray(c.properties?.className) &&
          c.properties.className.includes('language-mermaid'),
      );
      if (!isMermaid) ctx.wrapNode(node, { raw: CODE_WRAP });
    },
  },
});
