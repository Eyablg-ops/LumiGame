# Feuille de route — Lumi Quest

Dernière mise à jour : **2026-11-23**

## Principe directeur

Lumi Quest doit rester **sans stress** : pas de chrono, pas de classement, pas de perte de points, pas de pub. Chaque évolution est mesurée à l'aune de trois critères : **clarté pour l'enfant**, **sérénité sensorielle**, **utilité pour l'accompagnant**.

## Légende

- ✅ **Livré** — disponible dans le code et vérifié.
- 🚧 **En cours** — implémenté ou en cours de vérification.
- 🔜 **À venir** — priorisé, pas encore commencé.
- 💡 **Idée** — à explorer après validation pédagogique.

---

## Phase 1 — Fondations ✅

| Élément | État | Détail |
| --- | --- | --- |
| Moteur de règles C# | ✅ | `Lumi.Core` réutilisé, exposé par l'API rules sur le port `5100`, 22 tests xUnit. |
| Interface React/Vite/TS | ✅ | 4 îles, avatar évolutif, XP, graines, badges, série, boutique, audio et accessibilité. |
| API IA Python | ✅ | `/coach/suggest`, `/story/generate`, `/adapt`, mode `local` sans clé, 6 tests. |
| API auth C# / MySQL | ✅ | `apps/auth-api` sur le port `5200`, session parent, inscription/connexion/déconnexion, schéma `parent_users`. |
| Documentation | ✅ | README complet, Swagger sur `http://localhost:8000/docs`, script `scripts/dev.sh` (4 services). |
| Qualité | ✅ | Build TypeScript strict, 19 tests Vitest, audit npm à 0 vulnérabilité. |

## Phase 2 — Profil et accueil gamifié ✅

| Élément | État | Détail |
| --- | --- | --- |
| Onboarding en 2 étapes | ✅ | Prénom puis choix du compagnon, avec reprise possible depuis le profil. |
| 6 personnages jouables | ✅ | `lumi`, `pip`, `moka`, `nino`, `lila`, `pixel` : couleurs, traits, formes et saynèses propres. |
| Écran profil | ✅ | Carte d'explorateur, statistiques, changement de prénom et de personnage, badges récents. |
| Quêtes du jour | ✅ | 1 routine, 3 émotions, 3 respirations, barres de progression et récompenses affichées. |
| Coffre quotidien | ✅ | +40 XP et +10 graines quand les 3 quêtes sont terminées, badge « Journée parfaite ». |
| Bande de série 7 jours | ✅ | Visualisation douce des jours joués, sans culpabilisation des jours manqués. |
| Décor enfantin | ✅ | Ciel, soleil, nuages, arc-en-ciel, collines, étoiles et papillons en fond fixe. |
| Roadmap visible | ✅ | Détail dans ce fichier ; retirée de l'accueil enfant pour réduire la charge cognitive. |

## Phase 3 — Livre illustré et voix douce 🚧

| Élément | État | Détail |
| --- | --- | --- |
| 3 pages illustrées par histoire | 🚧 | Décor, humeur, posture, objets, ciel et distance du compagnon pilotés par `storyCatalog.ts`. |
| Personnage expressif | 🚧 | `StoryActor` et `EmotionFace` en SVG, expressions cohérentes avec l'émotion travaillée. |
| Voix française contrôlable | 🚧 | `SpeechSynthesis` via `useNarration` : écoute, pause, reprise, réécoute, arrêt, réglage éducateur. |
| Audio sans surprise | 🚧 | Aucune lecture au chargement, chimes doux, arrêt immédiat si le réglage est coupé. |
| Question intégrée | 🚧 | La question arrive après la dernière illustration ; réponse avec visages expressifs et conseil de Lumi. |
| Récompenses unifiées | 🚧 | XP et graines de la quête émotion donnés une seule fois par `advanceQuest()`. |

## Phase 7 — Espace Parent et sobriété cognitive ✅

| Élément | État | Détail |
| --- | --- | --- |
| Espace Enfant épuré | ✅ | Accueil limité à une salutation, une suggestion et trois activités ; plus d'XP, graines, quêtes, série ni feuille de route affichées. |
| Authentification Parent | ✅ | Compte `nom d'utilisateur + mot de passe` vérifié par l'API ASP.NET Core/C#, mot de passe haché PBKDF2, session HttpOnly, throttle et déconnexion. |
| Dashboard réorganisé | ✅ | Navigation latérale Aperçu / Activités / Réglages, en-tête de compte et contenu principal distinct ; plus de phrase « vue calme et factuelle ». |
| Suivi d'usage | ✅ | `usage` par date : sessions, activités terminées, XP gagnés ; calendrier 28 jours et barres de fréquence. |
| Suivi des activités et progression | ✅ | Sections Activités et Aperçu : routines, émotions, respirations, détail 7 jours, XP quotidiens et badges. |
| Réglages regroupés | ✅ | Prénom, compagnon, accessibilité, transparence IA, export et suppression déplacés dans l'Espace Parent. |
| Allègement sensoriel | ✅ | Masquage des badges IA/local et des notes éducateur côté enfant, astuce de respiration courte, suppression du choix d'émotion pendant la séance. |

## Phase 4 — Contenus et personnalisation 🔜

| Priorité | Élément | Description |
| --- | --- | --- |
| 1 | **RAG pédagogique** | Injecter un corpus d'histoires sociales relues par des professionnels pour remplacer les modèles locaux. |
| 2 | **Multi-profils locaux** | Plusieurs enfants sur le même appareil avec un code simple, sans compte en ligne. |
| 3 | **Calendrier visuel** | Vue semaine avec pictogrammes, liée aux quêtes quotidiennes et à la série. |
| 4 | **Routines personnalisées** | Créer ses propres routines depuis l'interface, avec relecture éducateur. |
| 5 | **Voix du parent** | Enregistrements locaux (IndexedDB), lecture c?t? enfant si activ?e, jamais export?s ni envoy?s en ligne. |

## Phase 5 — Usage réel et accompagnement 🔜

| Priorité | Élément | Description |
| --- | --- | --- |
| 1 | **Validation pédagogique** | Relecture des histoires, consignes et stratégies par un éducateur ou un orthophoniste. |
| 2 | **Rapport éducateur** | Export PDF hebdomadaire : routines, émotions travaillées, stratégies utilisées — sans donnée médicale. |
| 3 | **Mode tablette** | PWA installable avec service worker et fonctionnement hors ligne. |
| 4 | **Tests d'usage** | Observation de courtes séances avec enfants et ajustement des durées et des pictogrammes. |

## Phase 6 — Extension 💡

- Nouvelles îles : « Île des Histoires », « Atelier des Mains », « Maison des Calmes ».
- Décorations saisonnières achetables avec les graines de calme.
- Personnages supplémentaires et dialogues écrits avec l'enfant.
- Export de la progression vers un autre appareil sans compte en ligne.
- Langues supplémentaires après validation (anglais simple, arabe, espagnol).

---

## Suivi

La feuille de route est **versionnée avec le code** : toute nouvelle fonctionnalité doit mettre à jour ce fichier et la section 14 du `README.md`. L'état « Livré » n'est utilisé qu'après `npm run typecheck`, `npm run build`, `npm test`, `npm audit`, `dotnet test` et vérification dans le navigateur.
