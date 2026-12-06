# Photocity — site de vente

Page de vente de l'application Photocity (plateforme pour photographes) : présentation, vidéos de démo, captures d'écran, tarifs, FAQ et formulaire de demande de démo.

- `public/` : le site (HTML/CSS/JS statiques), médias dans `public/media/`
- `server.js` : serveur Node sans dépendance (fichiers statiques, vidéos en streaming, `/api/lead`, `/healthz`)
- `tools/mocks/` : sources des écrans et des vidéos (HTML animés). Régénération : `python3 tools/mocks/cap.py <dossier>` (captures) et `python3 tools/mocks/rec.py <dossier>` (vidéos), puis conversion ffmpeg.
- Déploiement : Railway (Dockerfile). Variable optionnelle `LEADS_FILE` (ex. `/data/leads.jsonl` avec un volume) ; sans elle, les demandes sont écrites dans les logs (`LEAD {...}`).

Tarifs : modifiez-les dans la section `#tarifs` de `public/index.html`.
