# Lumi Quest

![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)
![Vite 6](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.110%2B-009485?logo=fastapi&logoColor=white)
![.NET 10](https://img.shields.io/badge/.NET-10-512BD4?logo=dotnet&logoColor=white)
![MySQL / MariaDB](https://img.shields.io/badge/MySQL-MariaDB-00758F?logo=mysql&logoColor=white)

Application web française de suivi de routines et de régulation émotionnelle pour enfants, avec un espace enfant volontairement sobre et un espace parent protégé par une authentification serveur.

---

## Overview

Lumi Quest accompagne un enfant dans trois activités courtes : remettre une routine dans l'ordre, suivre une histoire illustrée avec un choix émotionnel, et pratiquer une respiration guidée. La progression est conservée localement dans le navigateur et présentée à l'enfant sous forme de parcours visuel, sans chiffres ni classement.

Le projet répond à deux besoins distincts :

- **Pour l'enfant** : proposer une interface calme, avec peu d'informations simultanées, des consignes courtes, des pictogrammes, une voix optionnelle et des récompenses douces.
- **Pour le parent ou l'éducateur** : consulter le suivi d'usage, ajuster les réglages, exporter la progression locale et accéder au jardin, aux badges et au profil détaillé.

La valeur principale est la séparation stricte des deux espaces : l'enfant ne voit ni statistiques ni réglages, tandis que le parent dispose d'un tableau de bord authentifié. Les services externes sont optionnels pour l'IA et les règles de jeu : l'application fournit des replis locaux. L'authentification parent, elle, nécessite l'API .NET et MySQL/MariaDB.

---

## Key Features

### Espace enfant

- **Profil initial** : saisie du prénom puis choix parmi six compagnons illustrés.
- **Accueil en parcours** : trois arrêts — Journée, Histoire, Calme — avec un indice visuel pour la prochaine activité et une célébration quand les trois objectifs du jour sont atteints.
- **Routines** : routines du matin et du soir, étapes illustrées à remettre dans l'ordre, validation via l'API de règles avec repli TypeScript, indice sur demande et réessais illimités.
- **Histoires émotionnelles** : six situations, six scénarios de trois pages, illustrations générées côté client, choix de l'émotion, consigne adaptative et narration optionnelle.
- **Respiration** : bulle guidée en 4-2-4, ou 5-2-6 en mode lent, avec démarrage manuel, pause, reprise et phase annoncée aux technologies d'assistance.
- **Récompenses douces** : notifications de réussite, graines, badges, décorations du jardin et objectifs quotidiens calculés localement.

### Espace parent

- **Authentification réelle** : création d'un compte unique `nom d'utilisateur + mot de passe`, connexion, vérification de session au chargement et déconnexion.
- **Tableau de bord réorganisé** : navigation latérale Aperçu / Activités / Réglages, métriques hebdomadaires, calendrier de 28 jours, graphiques de fréquence et de progression.
- **Activités** : totaux depuis le début de l'aventure et détail des sept derniers jours.
- **Réglages** : prénom, compagnon, sons, narration, animations réduites, contraste renforcé, respiration lente, transparence IA, export JSON et réinitialisation confirmée.
- **Jardin et profil** : écrans protégés par la session parent, avec boutique de décorations, collection de badges et progression détaillée.

### Services

- **API IA Python** : conseils de régulation, histoires courtes et adaptation de difficulté, avec mode local déterministe et repli automatique si un modèle externe échoue.
- **API de règles C#** : exposition HTTP de la bibliothèque testée `Lumi.Core` pour les routines, les questions d'émotion et les phases de respiration.
- **API d'authentification C# / MySQL** : session HttpOnly, mot de passe haché en PBKDF2-SHA256 et limitation des tentatives par session.

---

## Screenshots / Demo

Aucune capture d'écran n'est versionnée dans ce dépôt. Le répertoire `docs/` est vide ; les emplacements ci-dessous sont des indications pour de futures captures.

| Parcours | Emplacement suggéré |
| --- | --- |
| Accueil enfant et parcours du jour | `docs/screenshots/child-map.png` |
| Routine illustrée | `docs/screenshots/child-routine.png` |
| Histoire et choix émotionnel | `docs/screenshots/child-story.png` |
| Respiration guidée | `docs/screenshots/child-calm.png` |
| Connexion parent | `docs/screenshots/parent-auth.png` |
| Tableau de bord parent | `docs/screenshots/parent-dashboard.png` |

Principaux parcours après lancement :

1. Saisir un prénom, choisir un compagnon, puis suivre les trois activités de l'accueil.
2. Ouvrir l'Espace Parent, créer le compte parent, puis consulter Aperçu, Activités et Réglages.
3. Se déconnecter depuis l'Espace Parent pour revenir à l'accueil enfant et fermer la session serveur.

---

## Technology Stack

### Frontend

| Technologie | Version vérifiée | Rôle |
| --- | --- | --- |
| TypeScript | `^5.7.3` dans `package.json`, `5.9.3` verrouillée | Typage strict de l'application |
| React / React DOM | `^19.1.0`, `19.3.1` verrouillés | Interface utilisateur |
| Vite | `^6.2.0`, `6.4.6` verrouillé | Serveur de développement et build |
| Vitest | `4.1.12` verrouillé | Tests unitaires |
| API Web natives | Navigateur | `fetch`, `AbortController`, `localStorage`, Web Speech API, Web Audio API |

Aucun routeur, bibliothèque d'état global, kit UI ou framework CSS n'est utilisé. Le CSS est écrit dans `apps/web/src/styles.css`.

### Backend

| Technologie | Version vérifiée | Rôle |
| --- | --- | --- |
| Python | `>=3.9` documenté, `3.9.6` observé | API IA |
| FastAPI | `>=0.110,<1` | Routes HTTP et documentation `/docs` |
| Uvicorn | `>=0.29,<1`, extras `standard` | Serveur ASGI |
| Pydantic | `>=2.6,<3` | Validation et nettoyage des entrées |
| .NET / ASP.NET Core | `net10.0` | API de règles et API d'authentification |
| EF Core + Pomelo | `Pomelo.EntityFrameworkCore.MySql 9.0.0` | Accès MySQL |
| MySqlConnector | `3.0.0` | Pilote MySQL |
| xUnit | `2.9.3` | Tests de `Lumi.Core` |

### Database and infrastructure

- **MySQL / MariaDB** : table `parent_users` pour le compte parent. Le code suppose MySQL 8.0.36 par défaut et accepte MariaDB 10.11 via `LUMI_DB_VERSION=mariadb`.
- **`localStorage`** : progression enfant, réglages et historique d'usage sous la clé `lumi-quest-save-v2`, avec schéma de données version `3`.
- **Bash** : `scripts/dev.sh` lance les quatre services et arrête les processus au `Ctrl+C`.
- **npm, pip, dotnet CLI** : installation, build et exécution.

---

## Architecture

```mermaid
flowchart LR
    subgraph Browser["Navigateur"]
        UI["React SPA<br/>localhost:5173"]
        LS[("localStorage<br/>lumi-quest-save-v2")]
    end

    subgraph Services["Services locaux"]
        AUTH["Auth API<br/>ASP.NET Core :5200"]
        RULES["Rules API<br/>ASP.NET Core :5100"]
        AI["AI API<br/>FastAPI :8000"]
        DB[("MySQL / MariaDB<br/>lumi_quest")]
        CORE["Lumi.Core<br/>bibliothèque C#"]
    end

    UI <--> LS
    UI -->|"status · register · login · logout"| AUTH
    AUTH --> DB
    UI -->|"place · reset"| RULES
    RULES --> CORE
    UI -->|"coach · story · adapt"| AI
    AI -. "repli local" .-> UI
    RULES -. "repli TypeScript" .-> UI
```

Responsabilités :

- `apps/web` possède l'état de jeu, le rendu, les réglages et les replis hors ligne.
- `apps/api` fournit des réponses validées et sûres ; si un modèle externe est configuré mais échoue, il renvoie une réponse locale.
- `apps/rules-api` est une fine couche HTTP au-dessus de `Lumi.Core` ; il ne persiste pas les parties.
- `apps/auth-api` possède la seule base de données du projet et gère la session parent.
- Les origines CORS sont limitées à `http://localhost:5173` et `http://127.0.0.1:5173`.

---

## Project Structure

```text
Lumi-Quest/
├── README.md
├── ROADMAP.md
├── scripts/
│   └── dev.sh                         # lance les 4 services locaux
├── apps/
│   ├── web/                           # SPA React + Vite + TypeScript
│   │   ├── .env.example
│   │   ├── index.html
│   │   ├── package.json
│   │   ├── package-lock.json
│   │   ├── tsconfig.json
│   │   ├── vite.config.ts
│   │   ├── public/images/             # pictogrammes des routines
│   │   └── src/
│   │       ├── App.tsx                # état global, navigation, session parent
│   │       ├── main.tsx
│   │       ├── styles.css
│   │       ├── types.ts
│   │       ├── components/            # Header, avatars, toast, composants story/*
│   │       ├── data/                  # catalog.ts, storyCatalog.ts
│   │       ├── hooks/                 # useNarration.ts
│   │       ├── lib/                   # api, auth, progression, stats, storage, sons
│   │       └── screens/               # Map, Routine, Emotion, Calm, Parent, Garden...
│   ├── api/                           # FastAPI
│   │   ├── .env.example
│   │   ├── requirements.txt
│   │   ├── app/
│   │   │   ├── main.py                # routes HTTP
│   │   │   ├── schemas.py             # validation Pydantic
│   │   │   └── ai.py                  # stratégies locales, prompts, replis
│   │   └── tests/test_ai.py
│   ├── rules-api/                     # API de règles C#
│   │   ├── Lumi.Rules.Api.csproj
│   │   └── Program.cs
│   └── auth-api/                      # API d'authentification C# / MySQL
│       ├── Lumi.Auth.Api.csproj
│       ├── AuthDbContext.cs
│       ├── ParentPasswordHasher.cs
│       ├── Program.cs
│       ├── schema.sql
│       └── Properties/launchSettings.json
├── packages/
│   └── Lumi.Core/                     # logique pure : routines, quiz, respiration, sauvegarde
├── tests/
│   └── Lumi.Core.Tests/               # 22 cas xUnit
└── docs/                              # répertoire vide, emplacements de captures futures
```

---

## Prerequisites

| Logiciel | Version requise ou vérifiée | Remarque |
| --- | --- | --- |
| Node.js et npm | Node `>= 20` documenté | Aucun champ `engines` dans `package.json` |
| Python | `>= 3.9`, `3.9.6` observé | Nécessaire pour l'API IA |
| .NET SDK | `>= 10` | Tous les projets C# ciblent `net10.0` ; aucun `global.json` ne fixe le SDK |
| MySQL ou MariaDB | MySQL 8 ou MariaDB 10.11 | Nécessaire uniquement pour l'API d'authentification |
| Bash | présent | Nécessaire pour `scripts/dev.sh` |
| Navigateur moderne | — | Web Speech API et Web Audio API utilisées si disponibles |

Le script `scripts/dev.sh` n'installe pas les dépendances et ne démarre pas MySQL.

---

## Installation and Setup

Toutes les commandes ci-dessous partent de la racine du dépôt.

### 1. Interface web

```bash
cd apps/web
npm install
cp .env.example .env
cd ../..
```

`VITE_AI_API_URL`, `VITE_RULES_API_URL` et `VITE_AUTH_API_URL` sont optionnels ; les valeurs par défaut sont celles du fichier `.env.example`.

### 2. API IA

```bash
cd apps/api
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
cd ../..
```

Le fichier `.env` de l'API IA **n'est pas chargé automatiquement**. Pour utiliser le mode `openai`, exporter les variables avant de lancer uvicorn :

```bash
cd apps/api
source .env
cd ../..
```

### 3. Projets .NET

```bash
cd apps/rules-api && dotnet build && cd ../..
cd apps/auth-api && dotnet build && cd ../..
```

### 4. Base d'authentification

Démarrer MySQL/MariaDB, puis créer la base et la table :

```bash
mysql -u root -p < apps/auth-api/schema.sql
```

Le fichier `apps/auth-api/schema.sql` contient `CREATE DATABASE IF NOT EXISTS lumi_quest` et la table `parent_users`. L'API appelle aussi `Database.EnsureCreated()` au démarrage ; cette création automatique dépend des droits de l'utilisateur MySQL. Si la base est indisponible, le démarrage journalise un avertissement et les routes qui accèdent à la base renvoient une erreur.

### Environment variable templates

Interface web — `apps/web/.env.example` :

```dotenv
VITE_AI_API_URL=http://localhost:8000
VITE_RULES_API_URL=http://localhost:5100
VITE_AUTH_API_URL=http://localhost:5200/api/auth
```

API IA — `apps/api/.env.example` :

```dotenv
LUMI_AI_MODE=local
# LUMI_AI_MODE=openai
# LUMI_AI_API_KEY=sk-ton-cle-ici
# LUMI_AI_BASE_URL=https://api.openai.com/v1
# LUMI_AI_MODEL=gpt-4o-mini
LUMI_AI_TIMEOUT=8
LUMI_ALLOW_PERSONAL_DATA=false
```

`LUMI_ALLOW_PERSONAL_DATA` figure dans le fichier d'exemple mais n'est pas lu par le code actuel.

API d'authentification — variables d'environnement, sans fichier `.env.example` dédié :

```dotenv
LUMI_DB_CONNECTION="Server=localhost;Database=lumi_quest;User ID=root;Password=CHANGE_ME;CharSet=utf8mb4;"
LUMI_DB_VERSION=mysql
```

Remplacer `CHANGE_ME` par le mot de passe local. La valeur par défaut dans le code utilise `root` avec un mot de passe vide ; elle est adaptée à un développement local et doit être remplacée dans tout autre environnement.

---

## Running the Project

### Option recommandée : script unique

```bash
./scripts/dev.sh
```

Le script démarre :

| Service | URL |
| --- | --- |
| Interface web | `http://localhost:5173` |
| Documentation API IA | `http://localhost:8000/docs` |
| API de règles | `http://localhost:5100/routines` |
| API d'authentification | `http://localhost:5200/health` |

`Ctrl+C` arrête les quatre services. MySQL doit déjà être disponible.

### Option manuelle : quatre terminaux

```bash
# Terminal 1 — authentification
cd apps/auth-api && dotnet run --urls http://localhost:5200

# Terminal 2 — règles
cd apps/rules-api && dotnet run --urls http://localhost:5100

# Terminal 3 — IA
cd apps/api && source .venv/bin/activate && uvicorn app.main:app --reload --port 8000

# Terminal 4 — interface
cd apps/web && npm run dev
```

---

## API Documentation

### Conventions

- Les corps de requête sont au format JSON.
- Les erreurs explicites des API C# utilisent `{"error": "..."}`.
- FastAPI renvoie des erreurs de validation Pydantic au format `{"detail": [...]}`.
- L'interface web utilise des délais de 3500 ms pour l'IA et les règles, et 5000 ms pour l'authentification.

### AI API — FastAPI, port 8000

Documentation interactive : `http://localhost:8000/docs`.

| Méthode | Route | Description |
| --- | --- | --- |
| `GET` | `/health` | État du service et mode IA actif |
| `POST` | `/coach/suggest` | Stratégie de régulation |
| `POST` | `/story/generate` | Micro-histoire personnalisée |
| `POST` | `/adapt` | Paramètres de difficulté |

Champs de requête :

| Route | Champ | Type | Défaut | Contraintes |
| --- | --- | --- | --- | --- |
| `/coach/suggest` | `emotion` | string | `calme` | max 40 caractères ; valeur inconnue remplacée par `calme` |
| | `context` | string | `""` | max 160 caractères après nettoyage |
| | `age` | int | `7` | `3..12` |
| | `reduced_motion` | bool | `false` | — |
| `/story/generate` | `child_name` | string | `Lina` | max 20 caractères ; nettoyage des caractères non autorisés |
| | `emotion` | string | `calme` | max 40 caractères |
| | `goal` | string | `être calme` | max 160 caractères |
| | `level` | int | `1` | `1..10` |
| `/adapt` | `success_rate` | float | `0.5` | `0..1` |
| | `attempts` | int | `0` | `0..100` |
| | `reduced_motion` | bool | `false` | — |
| | `current_level` | int | `1` | `1..10` |

Exemples :

```bash
curl -X POST http://localhost:8000/coach/suggest \
  -H 'Content-Type: application/json' \
  -d '{"emotion":"peur","context":"bruit fort","age":7,"reduced_motion":true}'
```

```json
{
  "strategy_id": "souffle-bulle",
  "title": "Le souffle-bulle",
  "message": "Quand on a peur, souffler doucement aide le corps à se sentir en sécurité.",
  "steps": [
    "Pose tes mains sur ton ventre.",
    "Inspire doucement, comme pour gonfler une bulle.",
    "Souffle lentement, comme pour la faire voler.",
    "Recommence trois fois avec Lumi."
  ],
  "educator_note": "Respiration 4-2-4 simplifiée. Adapter la durée si l'enfant se sent étourdi.",
  "source": "local"
}
```

```bash
curl -X POST http://localhost:8000/adapt \
  -H 'Content-Type: application/json' \
  -d '{"success_rate":0.2,"attempts":6,"reduced_motion":false,"current_level":2}'
```

```json
{
  "choice_count": 2,
  "show_hints": true,
  "pacing": "slow",
  "reason": "Quelques essais ont été difficiles : on simplifie et on affiche un indice.",
  "source": "local"
}
```

```bash
curl -X POST http://localhost:8000/story/generate \
  -H 'Content-Type: application/json' \
  -d '{"child_name":"Lina","emotion":"joie","goal":"être calme","level":2}'
```

```json
{
  "title": "Lumi et le moment joyeux",
  "paragraphs": [
    "Lina a trouvé une petite lumière dans le jardin. La lumière dansait avec Lina.",
    "Ils ont couru ensemble jusqu'au vieux chêne. Lina a dit : « Je suis content ! »"
  ],
  "question": "Et toi, qu'est-ce que tu ferais à la place de Lina ?",
  "source": "local"
}
```

`/adapt` est déterministe et renvoie toujours `source: "local"`.

### Rules API — ASP.NET Core, port 5100

| Méthode | Route | Paramètres | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | — | État du service |
| `GET` | `/routines` | — | Routines et étapes |
| `GET` | `/emotions/questions` | — | Questions du quiz |
| `GET` | `/breathing/phase` | `elapsed` obligatoire ; `inhale=4` ; `hold=2` ; `exhale=4` | Phase et progression de la bulle |
| `POST` | `/routines/{id}/place` | corps `{sessionId, stepId}` | Pose une étape |
| `POST` | `/routines/{id}/reset` | corps `{sessionId}` | Réinitialise une partie |

Les sessions de routine sont conservées en mémoire dans un `ConcurrentDictionary` ; elles ne survivent pas à un redémarrage.

Exemples :

```bash
curl http://localhost:5100/breathing/phase?elapsed=5\&inhale=4\&hold=2\&exhale=4
```

```json
{
  "phase": "retiens",
  "progress": 1,
  "completedCycles": 0
}
```

```bash
curl -X POST http://localhost:5100/routines/matin/place \
  -H 'Content-Type: application/json' \
  -d '{"sessionId":"demo","stepId":"reveil"}'
```

```json
{
  "result": "Correct",
  "message": "Bravo ! Une étape de plus.",
  "placed": ["reveil"],
  "nextExpected": "toilettes",
  "isComplete": false
}
```

Erreurs explicites : `404 {"error":"Routine inconnue."}` pour un identifiant de routine inconnu, `400 {"error":"Étape inconnue."}` pour une étape inconnue.

### Auth API — ASP.NET Core / MySQL, port 5200

| Méthode | Route | Corps | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | — | État du service |
| `GET` | `/api/auth/status` | — | Session courante et existence d'un compte |
| `POST` | `/api/auth/register` | `{username, password}` | Crée le compte parent |
| `POST` | `/api/auth/login` | `{username, password}` | Ouvre une session |
| `POST` | `/api/auth/logout` | — | Ferme la session |

L'inscription renvoie `201` ; les autres réponses réussies renvoient `200`.

Exemples :

```bash
curl -X POST http://localhost:5200/api/auth/register \
  -H 'Content-Type: application/json' \
  -c cookies.txt \
  -d '{"username":"parent","password":"motdepasse12"}'
```

```json
{
  "authenticated": true,
  "username": "parent",
  "hasAccount": true
}
```

```bash
curl -X POST http://localhost:5200/api/auth/login \
  -H 'Content-Type: application/json' \
  -b cookies.txt -c cookies.txt \
  -d '{"username":"parent","password":"motdepasse12"}'
```

```bash
curl http://localhost:5200/api/auth/status -b cookies.txt
```

```json
{
  "authenticated": true,
  "username": "parent",
  "hasAccount": true
}
```

```bash
curl -X POST http://localhost:5200/api/auth/logout -b cookies.txt -c cookies.txt
```

Erreurs :

| Statut | Cas |
| --- | --- |
| `401` | Identifiants incorrects |
| `409` | Un compte existe déjà, ou collision unique sur le nom d'utilisateur |
| `422` | Nom d'utilisateur hors `^[a-z0-9_-]{3,40}$` ou mot de passe de moins de 8 caractères |
| `429` | Session verrouillée après cinq échecs, pour une minute |

Le nom d'utilisateur est normalisé en minuscules avec `Trim().ToLowerInvariant()`.

---

## Database Design

Seule l'API d'authentification utilise une base relationnelle. La progression de l'enfant reste dans `localStorage`.

```mermaid
erDiagram
    PARENT_USERS {
        int id PK
        varchar username UK
        varchar password_hash
        datetime created_at
    }
```

Détails vérifiés :

- Base `lumi_quest`, charset `utf8mb4`, collation `utf8mb4_unicode_ci`.
- Table `parent_users`, moteur InnoDB.
- `username` : `VARCHAR(40)`, unique et obligatoire.
- `password_hash` : `VARCHAR(255)`, obligatoire.
- `created_at` : `DATETIME(6)`, valeur par défaut `CURRENT_TIMESTAMP(6)`.
- Un seul compte parent est autorisé par la logique applicative ; cette contrainte n'est pas exprimée dans le schéma SQL.

Le format du mot de passe haché est `pbkdf2-v1$<iterations>$<base64 salt>$<base64 hash>` avec 100 000 itérations, un sel de 16 octets et une clé de 32 octets.

Côté navigateur, la clé `lumi-quest-save-v2` contient un objet `GameState` version `3` : profil, compagnon, XP, graines, badges, quêtes du jour, usage par date et réglages.

---

## Testing

Commandes vérifiées et résultats observés :

```bash
# Interface web
cd apps/web
npm run typecheck       # tsc --noEmit : OK
npm test                # Vitest : 4 fichiers, 20 tests : OK
npm run build           # tsc --noEmit && vite build : OK
npm audit --audit-level=high  # 0 vulnérabilité lors de la vérification

# API IA
cd ../api
.venv/bin/python -m unittest discover -s tests -v   # 6 tests : OK

# Logique C# partagée
cd ../../tests/Lumi.Core.Tests
dotnet test --nologo    # 22 cas xUnit : OK

# Builds des API C#
cd ../../apps/rules-api && dotnet build --nologo
cd ../auth-api && dotnet build --nologo
```

Ce qui est couvert :

- Vitest : progression, badges, quêtes quotidiennes, statistiques parent, catalogue d'histoires et client d'authentification.
- `unittest` Python : nettoyage des entrées, stratégies locales et adaptation déterministe.
- xUnit : règles de respiration, quiz émotionnel, ordre des routines et sauvegarde JSON de `Lumi.Core`.

Limites de couverture : aucun test de rendu React, aucun test HTTP automatisé pour les trois API, et aucun test du chemin avec fournisseur de modèle externe.

---

## Security

Mesures implémentées :

- **Entrées IA** : nettoyage avant validation, longueurs limitées, valeurs inconnues remplacées, émotions et prénoms normalisés.
- **Sorties IA** : filtrage par expressions interdites, validation des champs, longueurs bornées, et repli local si une réponse ne respecte pas le schéma attendu.
- **Prompt** : les textes de l'enfant sont traités comme des données, pas comme des instructions ; aucun diagnostic ni conseil médical n'est demandé.
- **Authentification** : mot de passe haché avec PBKDF2-SHA256, sel aléatoire, comparaison en temps constant, cookie de session HttpOnly et SameSite=Lax, validité de deux heures.
- **Limitation des échecs** : cinq tentatives infructueuses par session verrouillent la connexion pour une minute.
- **CORS** : origines limitées à `localhost:5173` et `127.0.0.1:5173` ; l'API d'authentification autorise les identifiants.
- **Données locales** : aucune télémétrie, aucune publicité et aucune clé API exposée au navigateur. Les enregistrements vocaux du parent (optionnels, espace Parent) sont stockés localement (IndexedDB dédiée), jamais envoyés au réseau et jamais inclus dans l’export JSON.

Limites à connaître avant une mise en production :

- Les sessions d'authentification et les parties de règles sont en mémoire : une seule instance, avec perte à chaque redémarrage.
- La limitation des tentatives est liée au cookie de session et peut être réinitialisée en le supprimant.
- Aucune récupération de compte, aucun jeton anti-CSRF dédié et aucun middleware d'authentification ASP.NET classique ne sont présents.
- Le cookie utilise `SameAsRequest` : il n'est pas marqué `Secure` en HTTP local.
- Les origines CORS sont codées en dur.
- La chaîne de connexion par défaut utilise `root` avec un mot de passe vide.
- Aucune redirection HTTPS n'est imposée.

---

## Future Improvements

- Rendre les origines CORS, le délai des requêtes et les paramètres de session configurables hors du code.
- Remplacer les sessions en mémoire par un stockage distribué et ajouter une rotation des secrets.
- Ajouter une limitation par adresse IP et par compte, avec journalisation des événements d'authentification.
- Prévoir une procédure de récupération de compte et réévaluer la protection CSRF pour un déploiement multi-origines.
- Ajouter des tests d'intégration HTTP pour toutes les API et des tests de composants pour l'interface.
- Mettre en place une CI exécutant typecheck, tests, builds et audit.
- Versionner de vraies captures d'écran dans `docs/screenshots/`.
- Faire relire les contenus pédagogiques par un éducateur ou un orthophoniste avant une utilisation réelle auprès d'enfants.

---

## Contributing

Aucun fichier `CONTRIBUTING.md` n'est présent dans le dépôt. Pour contribuer :

1. Créer une branche dédiée à partir de la branche principale.
2. Installer les dépendances et démarrer les services comme décrit ci-dessus.
3. Conserver les principes d'interface : français, consignes courtes, aucun chiffre ni statistique dans l'Espace Enfant.
4. Ajouter ou mettre à jour les tests concernés.
5. Exécuter les commandes de la section **Testing** avant de proposer une modification.
6. Décrire précisément le comportement attendu dans la pull request.

Comme aucune licence n'est fournie, clarifier les conditions de contribution avec le mainteneur avant toute publication publique.

---

## License

Aucun fichier `LICENSE`, `LICENCE` ou `COPYING`, et aucune métadonnée de licence dans `package.json` ou les projets `.NET`, n'est présent dans ce dépôt. Aucune licence ne doit être supposée ; un fichier de licence doit être ajouté par le mainteneur avant une publication publique.

---

## Author / Contact


Pour le perfectionnement produit et la feuille de route, consulter [ROADMAP.md](ROADMAP.md).
