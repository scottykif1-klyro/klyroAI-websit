# Déploiement en production — Vercel + Neon

## 1. Architecture

| Élément | Choix | Remarque Vercel |
| --- | --- | --- |
| Framework | Next.js 16 (App Router, Server Components, Server Actions, `src/proxy.ts`) | Détecté automatiquement (`vercel.json` : `framework: nextjs`) |
| Langage / UI | TypeScript, React 19, Tailwind CSS v4 | — |
| Base de données | PostgreSQL Neon via `postgres` (postgres.js) + Drizzle ORM | Adresse « pooled » + `prepare: false` (compatible PgBouncer) |
| Authentification admin | Comptes en base, bcrypt, JWT signé (`jose`) en cookie `httpOnly` | `AUTH_SECRET` obligatoire |
| E-mails | Nodemailer → SMTP Hostinger (port 465) | Délais d'attente courts (10–15 s) |
| Assistant IA | `@anthropic-ai/sdk`, modèle `claude-haiku-5-5` | Route en streaming, `maxDuration = 60` |
| Images téléversées | Stockées en base, servies par `/media/[id]` | 4 Mo max par envoi (limite Vercel : 4,5 Mo par requête) |
| Région | `fra1` (Francfort) dans `vercel.json` | Même région que la base Neon : latence minimale |

Toutes les pages publiques sont rendues à la demande (`force-dynamic`) : les modifications faites dans `/admin` apparaissent immédiatement, sans redéploiement.

## 2. Variables d'environnement (Vercel → Settings → Environment Variables)

| Variable | Obligatoire | Valeur |
| --- | --- | --- |
| `DATABASE_URL` | **oui** | Adresse Neon **pooled** (hôte contenant `-pooler`), `?sslmode=require&channel_binding=require` |
| `DATABASE_URL_UNPOOLED` | conseillée | Adresse Neon **directe** (sans `-pooler`), utilisée pour les migrations. Ajoutée automatiquement si vous passez par l'intégration Neon de Vercel |
| `AUTH_SECRET` | **oui** | Chaîne aléatoire de 32 caractères minimum |
| `ADMIN_PASSWORD` | **oui** (1er déploiement) | Mot de passe (12 caractères min.) du compte `support@klyroia.com`, créé s'il n'existe aucun compte |
| `NEXT_PUBLIC_SITE_URL` | **oui** | `https://www.klyroia.com` (intégrée au build : redéployer après modification) |
| `ANTHROPIC_API_KEY` | **oui** (assistant IA) | Clé de console.anthropic.com |
| `SMTP_HOST` | **oui** (e-mails) | `smtp.hostinger.com` |
| `SMTP_PORT` | **oui** | `465` |
| `SMTP_SECURE` | **oui** | `true` |
| `SMTP_USER` | **oui** | `support@klyroia.com` |
| `SMTP_PASSWORD` | **oui** | Mot de passe de la boîte support@ |
| `CONTACT_TO`, `MAIL_FROM`, `ADMIN_EMAIL`, `ADMIN_NAME` | non | Par défaut : support@klyroia.com / boîte SMTP / support@klyroia.com / Scotty Kif |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, `NEXT_PUBLIC_BING_SITE_VERIFICATION` | non | Codes de vérification des moteurs |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_META_PIXEL_ID` | non | Chargés seulement après consentement aux cookies |
| `DATABASE_POOL_MAX`, `MIGRATE_ON_PREVIEW` | non | Connexions par instance (défaut 5) ; `1` pour migrer aussi en prévisualisation |

Cochez au minimum l'environnement **Production** pour chaque variable.

## 3. Ce que fait le build

`npm run build` = `node scripts/prepare-db.mjs && next build` :

1. **Production** (`VERCEL_ENV=production`) : applique les migrations (`drizzle/`), ajoute les contenus officiels **sans jamais écraser** les modifications faites dans l'administration, et crée le compte administrateur s'il n'en existe aucun.
2. **Prévisualisation** : ne touche pas à la base de production (sauf `MIGRATE_ON_PREVIEW=1`).
3. **Sans `DATABASE_URL`** : le build réussit quand même ; aucune connexion n'est ouverte pendant la compilation.

## 4. Mise en ligne

1. Vercel → **Add New → Project** → importer `scottykif1-klyro/klyroAI-websit` (branche `main`).
2. Renseigner les variables (§ 2), puis **Deploy**.
3. Vérifier `https://<projet>.vercel.app/api/health` : il doit renvoyer `"ok": true`. Le détail (`database`, `authSecret`, `aiAssistant`, `email`) n'apparaît que lorsque vous êtes connecté à l'administration. Aucune valeur secrète n'est affichée.
4. Se connecter à `/admin` avec `support@klyroia.com` et `ADMIN_PASSWORD`, puis changer le mot de passe (« Mon compte »).
5. Tester : un message depuis `/contact` (arrivée dans support@klyroia.com), puis `/admin` → **Assistant IA** → **Lancer le test** (requête réelle : le modèle confirmé par Anthropic doit être `claude-haiku-5-5`), puis une question à l'assistant sur le site.

## 5. Domaine www.klyroia.com (DNS chez Hostinger)

1. Vercel → **Settings → Domains** : ajouter `www.klyroia.com` et `klyroia.com`.
2. Hostinger → hPanel → Domaines → klyroia.com → **DNS** : modifier **uniquement** l'enregistrement **A** de `@` et le **CNAME** de `www` avec les valeurs affichées par Vercel.
3. **Ne pas toucher aux enregistrements MX et TXT** (messagerie support@klyroia.com).

## 6. Google

1. Search Console → propriété **Domaine** `klyroia.com` → vérification par enregistrement TXT (Hostinger).
2. **Sitemaps** → `sitemap.xml` (17 pages + articles et réalisations publiés).
3. **Inspection de l'URL** → `https://www.klyroia.com` → « Demander l'indexation ».
4. Recommandé : fiche Google Business Profile « KlyroIA – Kinshasa ».

## 7. Site multilingue et e-mails

**Langues.** 33 langues (liste et ajout d'une langue : `src/i18n/locales.ts`). Le français est à la racine (`/services`), les autres langues ont un préfixe (`/en/services`, `/ar/services`…). **Le français est toujours la langue par défaut** : la langue du navigateur ou du téléphone n'est pas utilisée. Le choix fait dans le sélecteur (icône de traduction, en haut à droite) est mémorisé un an dans le cookie `klyroia_lang` et l'emporte toujours, y compris sur une ancienne adresse dans une autre langue. L'arabe, l'hébreu, l'ourdou et le persan s'affichent de droite à gauche.

**Traductions.** L'anglais est fourni avec le code (relu). Les 31 autres langues sont **générées automatiquement à chaque déploiement de production** (`scripts/i18n-generate.ts`, Claude Haiku 5.5, `ANTHROPIC_API_KEY` requis) : seuls les textes manquants sont traduits, en 20 minutes au plus (`I18N_TIME_BUDGET_MIN`) ; ce qui reste est complété au déploiement suivant. Coût indicatif : moins d'un dollar pour l'ensemble des langues. Les textes sources sont dans `src/i18n/sources.json` ; après l'ajout ou la modification de contenus dans l'administration, **Administration → Traductions → Analyser le site** puis **Compléter toutes les langues** (ou un nouveau déploiement).
**Une langue n'est proposée** (sélecteur, hreflang, plan du site) **qu'à partir de 90 % de textes traduits** ; une adresse dans une langue incomplète renvoie vers la page française. Le changement de langue recharge la page à l'adresse de la langue choisie (fiable sur tous les navigateurs) ; les saisies en cours des formulaires et la conversation avec l'assistant sont conservées.

**E-mails du formulaire.** À chaque demande valide : notification HTML à `CONTACT_TO` (défaut support@klyroia.com, « Répondre » écrit au visiteur) et confirmation HTML au visiteur, dans la langue du site au moment de l'envoi. Les images des e-mails sont servies par le site (`/email/…`) : `NEXT_PUBLIC_SITE_URL` doit être l'adresse publique. Une même demande renvoyée dans les 10 minutes n'est enregistrée et envoyée qu'une fois.

**Prévisualisation Vercel.** La migration `0004_i18n` (tables des traductions) n'est appliquée automatiquement qu'en production ; pour tester sur une prévisualisation reliée à une base de test, définir `MIGRATE_ON_PREVIEW=1`.

## 8. Mot de passe administrateur perdu

1. **Par e-mail** : page de connexion → « Mot de passe oublié ? » → code à 6 chiffres envoyé à l'adresse du compte.
2. **Secours, sans e-mail** : Vercel → Settings → Environment Variables → ajouter `ADMIN_RESET_PASSWORD` (Production, 12 caractères min.) avec le nouveau mot de passe → Deployments → **Redeploy** du dernier déploiement de production → se connecter avec `ADMIN_EMAIL` (par défaut support@klyroia.com) → **supprimer la variable** (sinon le mot de passe est réimposé à chaque déploiement).

## 9. Sécurité

- **Politique de sécurité du contenu (CSP)** : chaque page reçoit un jeton unique (nonce) ; seuls les scripts du site qui le portent peuvent s'exécuter. Un script injecté est bloqué. Les sites tiers ne peuvent pas afficher klyroia.com dans un cadre (`frame-ancestors 'none'`).
- **Robots aspirateurs et robots d'entraînement d'IA** (GPTBot, CCBot, ClaudeBot, Bytespider, HTTrack, Scrapy…) : interdits dans `robots.txt` et refusés par le serveur (erreur 403). Google, Bing et les aperçus de réseaux sociaux restent autorisés.
- **Connexion à l'administration** : après 5 échecs en 15 minutes (pour un compte ou depuis une adresse), la connexion est bloquée 15 minutes ; chaque connexion réussie envoie un e-mail d'alerte au titulaire du compte.
- **À activer dans Vercel** (gratuit) : projet → **Firewall** → activer **Bot Protection** (ou « Attack Challenge Mode » en cas d'attaque en cours).
- Limite : le design et les textes d'un site public sont forcément envoyés au navigateur de chaque visiteur ; leur copie ne peut pas être empêchée techniquement. Les conditions générales en interdisent la reproduction.

## 10. Limites connues

- La limite de débit de la connexion à l'administration et de l'assistant IA est conservée en mémoire, par instance ; celle du formulaire de contact s'appuie sur la base et vaut pour toutes les instances.
- `images.remotePatterns` accepte toute adresse `https` pour permettre de coller des liens d'images externes dans l'administration ; privilégiez la Médiathèque (`/media/…`).
- Les bases Neon gratuites se mettent en veille : la première visite après une période d'inactivité peut prendre une seconde de plus.
