# Agent IA WhatsApp KlyroIA — guide de mise en service

Agent conversationnel connecté au numéro WhatsApp Business **+243 812 622 804** via l'API officielle **WhatsApp Business Cloud API** (Meta), avec Claude (Anthropic) comme moteur conversationnel, transfert vers l'équipe humaine, CRM et tableau de bord dans `/admin`.

## 1. Architecture

```
Client WhatsApp ──► Meta Cloud API ──► POST /api/whatsapp/webhook  (signature HMAC vérifiée)
                                          │ 1. enregistre le message (sans doublon, wamid unique)
                                          │ 2. répond 200 immédiatement
                                          ▼ 3. after() : traitement asynchrone
                                   Agent IA (Claude, outils)
                         ┌────────────────┼──────────────────────┐
                 save_lead_info    transfer_to_human        réponse texte
                   (CRM)        (IA en pause + alertes)   ──► Meta ──► Client
                                          ▼
                    Tableau de bord /admin (alertes en direct, e-mail)
                    Conseiller : prend la main, répond, réactive l'IA
```

| Élément | Choix | Pourquoi |
| --- | --- | --- |
| Application | Next.js 16 (existant) : webhook, API et tableau de bord dans le même projet | Un seul déploiement, même authentification et même base que le site |
| Base | PostgreSQL Neon + Drizzle (migration `drizzle/0003_whatsapp_agent.sql`) | Appliquée automatiquement au déploiement |
| IA | `claude-opus-5-5`, réflexion « low » (réglable), bascule automatique en cas de refus, cache de prompt | Réponses rapides et précises ; base de connaissances en cache |
| Messagerie | WhatsApp Cloud API (Graph API `v23.0`, réglable) | Méthode officielle uniquement |
| Temps réel | Interrogation légère toutes les 3 à 5 s + alertes navigateur + son | Vercel n'héberge pas de WebSocket ; fonctionne partout sans service tiers |
| E-mail | SMTP Hostinger existant | Alertes de transfert et d'attribution |
| Secrets | Chiffrés AES-256-GCM en base (`CONFIG_ENCRYPTION_KEY`), jamais renvoyés au navigateur | Saisie depuis l'administration, rien dans le code |

### Garanties de fonctionnement

- **Pas de doublon** : l'identifiant WhatsApp de chaque message est unique en base ; un webhook renvoyé par Meta est ignoré.
- **Jamais l'IA et un humain en même temps** : l'IA ne répond que si la conversation est « IA active ». Prendre la main, attribuer ou répondre depuis le tableau de bord met l'IA en pause *avant* l'envoi ; l'IA revérifie le statut juste avant chaque envoi et abandonne sa réponse si un conseiller a pris la main.
- **Un seul traitement par conversation** (verrou en base) ; les messages envoyés en rafale sont regroupés en une seule réponse.
- **En cas d'erreur** (clé Anthropic absente ou invalide, API indisponible, réponse vide, refus du modèle, volume anormal) : la conversation est transférée à l'équipe et le client est prévenu.
- **Sécurité** : signature `X-Hub-Signature-256` obligatoire, seuls les événements du Phone Number ID configuré sont traités, contacts bloquables, journal technique consultable.
- **Fenêtre de 24 h** : WhatsApp n'autorise un message libre que dans les 24 h suivant le dernier message du client ; le tableau de bord l'indique et bloque l'envoi au-delà.

## 2. Rôles

| Rôle | Accès |
| --- | --- |
| Administrateur | Tout, dont Configuration WhatsApp et IA, Équipe |
| Superviseur | Conversations, attribution, réactivation de l'IA, supervision, CRM, base de connaissances, contenus du site |
| Conseiller | Conversations (prendre en charge, répondre, réactiver l'IA sur ses conversations attribuées), CRM, lecture de la base de connaissances |

## 3. Ce que vous devez faire (étape par étape)

### Étape A — Variables Vercel (5 min)

1. Générez une clé : `openssl rand -base64 48` (ou un générateur de mot de passe de 48 caractères).
2. Vercel → projet → **Settings → Environment Variables** → ajoutez `CONFIG_ENCRYPTION_KEY` = cette valeur (Production). Conservez-la : si elle change, il faudra ressaisir les identifiants.
3. Vérifiez que `ANTHROPIC_API_KEY`, `DATABASE_URL`, `AUTH_SECRET` existent déjà. Redéployez.

### Étape B — Clé API Anthropic (si pas déjà faite)

1. https://console.anthropic.com → **Billing** : ajoutez des crédits.
2. **Settings → API keys → Create key** (nom : « KlyroIA WhatsApp »). Copiez la clé (`sk-ant-…`).
3. Collez-la dans `/admin/configuration` → *API Anthropic*, puis **Tester la clé Anthropic**.

### Étape C — Meta : compte, application et numéro (30–60 min)

> ⚠️ **Le numéro +243 812 622 804 est-il utilisé dans l'application WhatsApp ou WhatsApp Business sur un téléphone ?**
> - Si oui, deux options : **(1) coexistence** — garder l'application WhatsApp Business sur le téléphone ET connecter la Cloud API (proposé par Meta lors de l'inscription « Embedded Signup » si votre pays et votre compte sont éligibles) ; **(2) migration** — supprimer le compte WhatsApp du téléphone (Paramètres → Compte → Supprimer mon compte), puis l'ajouter à la Cloud API : l'historique du téléphone n'est pas transféré.
> - Dites-moi laquelle vous préférez avant de toucher au numéro.

1. **Portefeuille d'entreprise** : https://business.facebook.com → créez (ou sélectionnez) le portefeuille « KlyroIA ». Recommandé : **Paramètres → Centre de sécurité → Vérification de l'entreprise** (documents officiels de KlyroIA), nécessaire pour lever les limites d'envoi et afficher le nom vérifié.
2. **Application** : https://developers.facebook.com → **Mes applications → Créer une application** → cas d'usage **« Communiquer avec les clients via WhatsApp »** (type Entreprise) → reliez-la au portefeuille KlyroIA.
3. **Numéro** : dans l'application → **WhatsApp → Configuration de l'API** (API Setup) → **Ajouter un numéro de téléphone** → +243 812 622 804, nom d'affichage « KlyroIA », catégorie, puis vérification par SMS ou appel.
4. Sur la même page, copiez **l'ID du numéro de téléphone** (Phone Number ID) et **l'ID du compte WhatsApp Business** (WABA ID).
5. **Jeton permanent** : https://business.facebook.com → **Paramètres → Utilisateurs → Utilisateurs système → Ajouter** (nom « klyroia-api », rôle Administrateur) → **Attribuer des éléments** : l'application (contrôle total) et le compte WhatsApp (contrôle total) → **Générer un jeton** : application KlyroIA, expiration **Jamais**, autorisations `whatsapp_business_messaging` et `whatsapp_business_management`. Copiez le jeton (il ne sera plus affiché).
6. **App Secret** : developers.facebook.com → votre application → **Paramètres de l'application → Général → Clé secrète** → Afficher → copiez.
7. **Moyen de paiement** : https://business.facebook.com/wa/manage → *Paramètres de paiement*. Les réponses aux clients dans la fenêtre de 24 h sont gratuites ; seuls les messages modèles (initiés par l'entreprise) sont facturés.

### Étape D — Connecter KlyroIA (10 min)

1. `https://www.klyroia.com/admin/configuration` → *WhatsApp Business Cloud API* : collez Phone Number ID, WABA ID, jeton, App Secret → **Générer un jeton** de vérification → **Enregistrer**.
2. **Tester la connexion WhatsApp** : le numéro et le nom vérifié s'affichent.
3. developers.facebook.com → application → **WhatsApp → Configuration → Webhook → Modifier** :
   - URL de rappel : `https://www.klyroia.com/api/whatsapp/webhook` (exactement l'adresse affichée dans la page Configuration, avec `www`) ;
   - Jeton de vérification : celui affiché dans la page Configuration ;
   - **Vérifier et enregistrer**, puis dans *Champs de webhook* : **S'abonner à `messages`**.
4. Retour dans Configuration → **Abonner l'application aux webhooks**.
5. Si « Tester la connexion » indique que le numéro n'est pas enregistré : **Enregistrer le numéro** avec un PIN à 6 chiffres de votre choix (gardez-le : c'est le code de vérification en deux étapes du numéro).
6. developers.facebook.com → application → **Publier** / passer en mode **Live** (URL de politique de confidentialité : `https://www.klyroia.com/confidentialite`).
7. *Notifications* : indiquez les adresses qui reçoivent les alertes (ex. `support@klyroia.com`).

### Étape E — Tester

1. Depuis un téléphone personnel, écrivez « Bonjour » au +243 812 622 804 : la réponse de l'IA arrive en quelques secondes, la conversation apparaît dans `/admin/conversations`.
2. Écrivez « Je veux parler à un conseiller » : alerte dans le tableau de bord (+ e-mail), statut « À reprendre », l'IA se tait.
3. Répondez depuis le tableau de bord, puis **Réactiver l'agent IA**.
4. `https://www.klyroia.com/api/health` doit afficher `"whatsapp": true` et `"whatsappAgentAi": true`.

### Étape F — Base de connaissances et équipe

- `/admin/connaissances` : ajoutez vos offres, **tarifs validés**, délais, procédures et réponses fréquentes (ou importez un PDF). Sans tarif dans la base, l'agent ne donne jamais de prix et propose un devis.
- `/admin/utilisateurs` : créez les comptes de vos collaborateurs (rôle Conseiller ou Superviseur).
- Activez les alertes du navigateur (bouton en bas du menu) sur les postes de l'équipe.

## 4. Exploitation

- **Journal technique** : bas de la page Configuration (webhook, envois, erreurs IA).
- **Jeton expiré / révoqué** : les envois échouent (erreur 190), les conversations sont transférées à l'équipe ; générez un nouveau jeton (étape C5) et collez-le dans Configuration.
- **Supervision** : signalez les réponses incorrectes depuis le fil, puis corrigez la base de connaissances ; consultez `/admin/supervision`.
- **Sauvegardes** : Neon conserve un historique (point-in-time restore) selon votre offre — vérifiez la durée de rétention dans la console Neon (*Settings → Storage / History retention*).
- **Médias** : les images, vocaux et documents reçus sont consultables dans le fil (Meta les conserve 30 jours). L'IA lit les images ; pour un message vocal, elle invite le client à écrire.

## 5. Limites connues

- Pas de WebSocket : alertes par interrogation toutes les 5 s (conversation ouverte : 3 s).
- Les messages modèles (relance d'un client après 24 h) ne sont pas encore gérés : ils nécessitent des modèles approuvés par Meta.
- Le traitement IA s'exécute après la réponse au webhook (`after`, 60 s max sur Vercel). En cas d'arrêt inattendu, la conversation reste « sans réponse » : la page de la conversation l'indique et propose **Relancer l'agent IA**.
