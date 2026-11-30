# KlyroIA — site web officiel

Site institutionnel de **KlyroIA** (https://www.klyroia.com) — *L'intelligence au service de vos ambitions.*
Site public en français + espace d'administration sécurisé connecté à une base PostgreSQL.

## Stack technique

| Élément | Choix |
| --- | --- |
| Framework | Next.js 16 (App Router, Server Components, Server Actions), React 19, TypeScript |
| Styles | Tailwind CSS v4 (design tokens dans `src/app/globals.css`) |
| Base de données | PostgreSQL via Drizzle ORM (`src/db/schema.ts`, migrations SQL dans `drizzle/`) |
| Authentification | Comptes en base, mots de passe bcrypt, session JWT signée (cookie `httpOnly`), protection des routes `/admin` par `src/proxy.ts` |
| E-mails | Nodemailer (SMTP) — notification des demandes de contact + accusé de réception |
| Polices | Inter + Plus Jakarta Sans auto-hébergées (`@fontsource`), aucun appel à Google Fonts |
| Icônes | lucide-react (+ icônes WhatsApp, Facebook, LinkedIn intégrées) |

## Pages

- `/` Accueil · `/a-propos` · `/services` et `/services/[slug]` (7 services) · `/solutions` et `/solutions/[slug]`
- `/secteurs` · `/realisations` et `/realisations/[slug]` · `/blog` et `/blog/[slug]` · `/contact` · `/confidentialite`
- Page 404 personnalisée, pages d'erreur, `sitemap.xml`, `robots.txt`, image Open Graph, manifeste, favicon
- `/admin` : tableau de bord, demandes de contact, services, solutions, réalisations, blog, secteurs, médiathèque, textes et coordonnées, utilisateurs, mon compte

## Rôles de l'administration

- **Administrateur** : tout, y compris paramètres publics, utilisateurs et suppression des demandes.
- **Superviseur** (anciennement Éditeur) : contenus, médiathèque, demandes, conversations WhatsApp, supervision de l'IA, CRM et base de connaissances.
- **Conseiller** : conversations WhatsApp, réponses aux clients, CRM, consultation de la base de connaissances et des demandes.

## Installation locale

```bash
npm install
cp .env.example .env        # puis compléter les variables
npm run db:setup            # migrations + contenus officiels + compte administrateur initial
npm run dev                 # http://localhost:3000  — administration : /admin
```

## Variables d'environnement

| Variable | Obligatoire | Rôle |
| --- | --- | --- |
| `DATABASE_URL` | oui | Connexion PostgreSQL (`postgres://user:pass@host:5432/db`). Ajoutez `?sslmode=require` si votre hébergeur l'exige. |
| `NEXT_PUBLIC_SITE_URL` | oui | `https://www.klyroia.com` (URL canoniques, sitemap, Open Graph). |
| `AUTH_SECRET` | oui | Secret de signature des sessions, 32 caractères minimum (`openssl rand -base64 48`). |
| `ADMIN_PASSWORD` | au 1er déploiement | Mot de passe (≥ 12 caractères) du compte administrateur **support@klyroia.com**, créé automatiquement s'il n'existe aucun compte. |
| `ADMIN_EMAIL`, `ADMIN_NAME` | non | Par défaut : `support@klyroia.com` et `Scotty Kif`. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD` | recommandé | Serveur d'envoi des e-mails. Sans SMTP, les demandes sont enregistrées en base mais pas transmises par e-mail (un avertissement s'affiche dans l'admin). |
| `MAIL_FROM` | non | Expéditeur. Par défaut : la boîte `SMTP_USER` (obligatoire chez Hostinger). |

**Messagerie Hostinger** : `SMTP_HOST=smtp.hostinger.com`, `SMTP_PORT=465`, `SMTP_SECURE=true`, `SMTP_USER=support@klyroia.com`, `SMTP_PASSWORD=` mot de passe de la boîte (hPanel → E-mails).
| `CONTACT_TO` | non | Destinataire des demandes (défaut : `support@klyroia.com`). |
| `ANTHROPIC_API_KEY` | oui (assistant IA) | Clé API Anthropic pour l'assistant du site (modèle `claude-opus-5-5`, secours automatique activé). Sans clé, l'assistant affiche un message renvoyant vers WhatsApp. |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` / `NEXT_PUBLIC_BING_SITE_VERIFICATION` | non | Codes de vérification Google Search Console / Bing Webmaster Tools. |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | non | Google Analytics 4 (`G-…`), chargé **uniquement** si le visiteur accepte la mesure d'audience. |
| `NEXT_PUBLIC_META_PIXEL_ID` | non | Pixel Meta, chargé **uniquement** si le visiteur accepte les cookies marketing. |

## Assistant IA

Bouton en bas à droite de chaque page : il répond uniquement aux questions sur KlyroIA à partir des contenus officiels (services, secteurs, coordonnées, FAQ — lus en base et mis en cache), et propose à chaque réponse de poursuivre avec un conseiller sur WhatsApp. Route serveur : `src/app/api/agent/route.ts` (streaming, limite de 30 messages par visiteur et par 10 minutes). Consignes : `src/lib/agent/knowledge.ts`.

## Agent IA WhatsApp

Service client sur le numéro WhatsApp Business officiel (WhatsApp Cloud API de Meta + Claude) : réponses automatiques, qualification des prospects (CRM), transfert vers l'équipe, tableau de bord temps réel (`/admin/conversations`, `/admin/crm`, `/admin/supervision`, `/admin/connaissances`, `/admin/configuration`). Guide complet de mise en service : [`WHATSAPP-AGENT.md`](./WHATSAPP-AGENT.md).

## Cookies

À la première visite, une fenêtre demande le consentement avant l'accès au site : **Tout accepter**, **Tout refuser** ou **Personnaliser** (nécessaires / mesure d'audience / marketing). Le choix est conservé 6 mois dans le cookie `klyroia_consent` et modifiable via « Gérer les cookies » en pied de page. Aucun outil tiers n'est chargé sans accord.

## Déploiement sur www.klyroia.com

### Option A — Vercel + PostgreSQL managé (recommandé)

Guide détaillé : [`DEPLOIEMENT.md`](./DEPLOIEMENT.md).

1. Créer une base PostgreSQL (Neon, Supabase, Railway, etc.) et récupérer son URL.
2. Importer le dépôt GitHub dans Vercel (framework détecté : Next.js).
3. Renseigner les variables d'environnement ci-dessus dans Vercel (Production).
4. Rien à lancer à la main : `npm run build` applique automatiquement les migrations, ajoute les contenus officiels (sans écraser vos modifications) et crée le compte administrateur `support@klyroia.com` lors du premier déploiement.
5. Déployer, puis dans Vercel → *Domains* : ajouter `www.klyroia.com` et `klyroia.com` (redirection vers `www`). Chez le registraire DNS : enregistrement `CNAME www → cname.vercel-dns.com` et `A @ → 76.76.21.21` (valeurs affichées par Vercel).
6. Se connecter sur `https://www.klyroia.com/admin`, changer le mot de passe initial (« Mon compte »).

### Option B — Serveur Node.js (VPS)

```bash
npm ci && npm run build && npm run db:setup
npm start                    # port 3000, derrière Nginx/Caddy avec HTTPS (Let's Encrypt)
```

Utilisez un gestionnaire de processus (pm2, systemd) et un proxy inverse qui transmet l'en-tête `X-Forwarded-For`.

### Après la mise en ligne

- Déclarer `https://www.klyroia.com/sitemap.xml` dans Google Search Console et Bing Webmaster Tools.
- Envoyer un message test depuis `/contact` et vérifier sa réception sur `support@klyroia.com`.

## Contenus

- Les contenus initiaux (7 services, 10 secteurs, textes officiels, 1 article de lancement) sont dans `src/content/defaults.ts` et chargés par `npm run db:seed` **sans jamais écraser** ce qui a été modifié depuis l'administration.
- Aucune réalisation ni aucun produit n'est pré-rempli : ils s'ajoutent depuis l'administration et ne s'affichent qu'une fois cochés « Publié ».
- Le blog, les produits et les réalisations acceptent du Markdown simple (`## titre`, `**gras**`, listes, liens).
- Les images (logos, captures, couvertures) se téléversent dans **Médiathèque** (stockées en base, servies sur `/media/<id>`).

## Ajouter l'anglais plus tard

Toutes les chaînes de navigation sont centralisées (`src/lib/site.ts`) et les métadonnées déclarent déjà `fr-CD` / `x-default`.
Pour ajouter l'anglais : introduire un segment `src/app/(site)/[locale]/`, des dictionnaires `fr`/`en`, des colonnes de traduction (ou tables `*_translations`) et des `alternates.languages` par page.

## Photos

`public/images/` (accueil plein écran, portrait du fondateur, image de partage) est généré depuis `scripts/assets/klyroia-hero-source.png` par `node scripts/build-photos.mjs`.

## Logo

Les déclinaisons détourées du logo (`public/brand/*.png`, `src/app/apple-icon.png`) ont été générées depuis le fichier officiel `scripts/assets/klyroia-logo-source.webp` par `node scripts/build-logo.mjs`. Remplacez le fichier source par un logo vectoriel officiel (SVG) dès qu'il est disponible.
