# Weihnachtsedition auf Cloudflare

Adresse: https://chefsache.aaron-rinberger.workers.dev

Die Seite selbst liegt im Pages-Projekt `chefsache` (https://chefsache-9na.pages.dev). Der Worker in `src/worker.js` liefert sie unter der workers.dev-Adresse aus. Das Pages-Projekt muss deshalb bestehen bleiben.

## Seite aktualisieren

1. `site/index.html` aus `Chefsache_Weihnachten_Cloudflare.zip` entpacken.
2. Im Cloudflare-Dashboard unter Workers & Pages das Projekt `chefsache` öffnen, **Create deployment** wählen und die Datei hochladen.

Der Worker braucht dafür kein neues Deployment.

## Worker ändern

```sh
npm install
npm run deploy
```
