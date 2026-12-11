# API vues et notes (Cloudflare Worker)

Petit Worker (≈100 lignes) qui stocke, par article, le nombre de vues et les notes en étoiles
dans un espace Cloudflare KV. Aucun cookie, aucune IP ni aucun identifiant n'est conservé.
Le plan gratuit de Cloudflare suffit largement pour un blog.

```bash
cd worker
npx wrangler login
npx wrangler kv namespace create STATS   # copier l'id dans wrangler.toml
# adapter ALLOWED_ORIGINS dans wrangler.toml (URL exacte du blog)
npx wrangler deploy                      # affiche l'URL https://zaleexplains-stats.<compte>.workers.dev
```

Puis renseigner cette URL dans `engagement.endpoint` de `src/config.ts` et republier le blog.

Limites assumées : une note ou une vue peut être renvoyée par un script malveillant (pas de
compte, donc pas d'identité). Les écritures sont limitées à l'origine du blog et les valeurs sont
validées ; pour durcir, ajouter une règle de _rate limiting_ dans le tableau de bord Cloudflare.
