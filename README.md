# 🏭 Développez façon TPS — Usine Logicielle Zero-Defect

> **Défi :** Développez façon TPS (Toyota Production System) — *La Nuit de l'Info*  
> **Porteur :** Hub UPHF - INSA Hauts-De-France / Toyota Motor Manufacturing France (TMMF)  
> **Thème :** Sécurité, Qualité, Kaizen

---

## 🎯 Philosophie & Principes TPS

Ce dépôt implémente une **usine logicielle** inspirée du **Toyota Production System (TPS)** où la qualité et la sécurité sont garanties à chaque étape :

- **Jidoka (Qualité intégrée) & Principe Andon** : arrêt immédiat de la chaîne CI/CD dès la première anomalie (erreur de typage, warning linter, test en échec, baisse de couverture, faille de dépendance ou secret exposé).
- **Kaizen (Amélioration continue)** : petits incréments atomiques, commits réguliers normalisés et exigence stricte de **100 % de couverture de tests** sur chaque module livré.
- **DevSecOps (Zero Trust / Zero Secret)** : aucune donnée sensible en dur dans le code, configuration externalisée via variables d'environnement validées, audit automatique des dépendances (`npm audit`) et scan de secrets (`Gitleaks`).

---

## 🏗️ Architecture Modulaire (Clean / Hexagonale)

Le code suit une séparation stricte des responsabilités en trois couches découplées et testables indépendamment :

```text
.
├── .github/workflows/
│   └── ci-tps.yml                              # Pipeline CI/CD TPS (Jidoka, Kaizen, DevSecOps)
├── src/
│   ├── domain/                                 # 1. Logique Métier Pure (0 dépendance externe)
│   │   └── quality-gate.ts                     # Entités, règles Jidoka/Andon et port Repository
│   ├── services/                               # 2. Services Applicatifs & Adaptateurs Données
│   │   ├── in-memory-inspection.repository.ts  # Adaptateur de persistance immuable en mémoire
│   │   └── kaizen-inspection.service.ts        # Orchestration des inspections et indicateurs Kaizen
│   ├── interface/                              # 3. Couche Interface & Configuration
│   │   ├── andon-controller.ts                 # Formatage des rapports et codes de sortie Andon
│   │   └── env-config.ts                       # Lecture et validation sécurisée de l'environnement
│   └── index.ts                                # Point d'entrée public & assemblage (DI)
├── tests/                                      # Suite de tests unitaires miroir (100 % coverage)
│   ├── domain/quality-gate.test.ts
│   ├── services/in-memory-inspection.repository.test.ts
│   ├── services/kaizen-inspection.service.test.ts
│   ├── interface/andon-controller.test.ts
│   ├── interface/env-config.test.ts
│   └── index.test.ts
├── .env.example                                # Modèle de variables d'environnement (sans secret)
├── .gitleaks.toml                              # Configuration du détecteur de secrets Gitleaks
├── .gitignore                                  # Exclusion des artefacts, builds et fichiers .env
├── eslint.config.mjs                           # Règles ESLint strictes (0 warning toléré)
├── tsconfig.json                               # Configuration TypeScript ultra-stricte
├── tsconfig.build.json                         # Configuration de compilation de production
└── vitest.config.ts                            # Configuration Vitest + seuils de couverture à 100 %
```

### Flux de dépendances
`interface` ➔ `services` ➔ `domain`  
La couche `domain` ne dépend d'aucun framework ni adaptateur technique. Toute nouvelle règle métier est d'abord écrite dans `src/domain/` accompagnée de son test unitaire dans `tests/domain/`.

---

## 🌿 Règles Git & Conventions de Commits

### Stratégie de branches
- **`main`** : branche de production stable (évaluée toutes les 15 minutes). Aucun push direct : fusion uniquement par Pull Request avec Quality Gate au vert.
- **`dev`** : branche d'intégration continue.
- **`feat/<sujet>` / `fix/<sujet>` / `test/<sujet>`** : branches courtes dédiées à une micro-tâche Kaizen.

### Conventional Commits
Chaque message de commit doit respecter le format `<type>(<scope optionnel>): <description concise>` :

| Préfixe | Usage | Exemple |
| :--- | :--- | :--- |
| `feat:` | Ajout d'une fonctionnalité métier testée | `feat(domain): add defect rate threshold check` |
| `fix:` | Correction d'un bug avec test de non-régression | `fix(interface): trim blank TPS_LINE_NAME variable` |
| `test:` | Ajout ou renforcement de tests unitaires | `test(services): cover empty Kaizen summary state` |
| `refactor:` | Amélioration interne sans changement de comportement | `refactor(domain): extract violation collector` |
| `ci:` | Évolution du pipeline GitHub Actions / DevSecOps | `ci(gitleaks): enforce full git history scan` |
| `docs:` | Mise à jour de la documentation | `docs(readme): document quality gate scripts` |

---

## 🚀 Installation & Commandes Qualité

### Prérequis
- **Node.js** `>= 20.0.0` (recommandé : Node.js 22 LTS)
- **npm** `>= 10.0.0`

### Mise en route
```bash
# 1. Installer les dépendances
npm install

# 2. Créer la configuration locale (non versionnée)
cp .env.example .env
```

### Commandes de vérification (Quality Gate local)

| Commande | Rôle | Critère d'acceptation TPS |
| :--- | :--- | :--- |
| `npm run lint` | Analyse statique ESLint (`strictTypeChecked`) | **0 erreur, 0 warning** (`--max-warnings=0`) |
| `npm run typecheck` | Vérification stricte des types TypeScript | **0 erreur de typage** |
| `npm test` | Exécution rapide des tests unitaires Vitest | **100 % des tests passants** |
| `npm run test:coverage` | Tests unitaires + rapport de couverture V8 (`coverage/`) | **100 % lines / branches / functions / statements** |
| `npm run build` | Compilation TypeScript vers `dist/` | **Build propre sans erreur** |
| `npm run security:audit` | Audit de sécurité des dépendances npm | **0 vulnérabilité modérée/haute/critique** |
| `npm run quality-gate` | Exécute toute la chaîne locale (lint + types + coverage + build) | **Validation complète avant chaque commit/push** |

---

## 🔍 Pipeline CI/CD GitHub Actions (`ci-tps.yml`)

Déclenchée automatiquement sur chaque `push` (`main`, `dev`) et chaque `pull_request`, la chaîne s'arrête immédiatement au moindre défaut (**Principe Andon**) :

1. **`1. Jidoka — Lint & Static Analysis`** : installation déterministe (`npm ci`), `npm run lint` (`--max-warnings=0`), `npm run typecheck` et `npm run build`.
2. **`2. Kaizen — Unit Tests & Coverage`** : exécution de `npm run test:coverage` (échec immédiat sous 100 % de couverture) et publication de l'artefact `coverage-report` (HTML, LCOV, JSON).
3. **`3. DevSecOps — Security Audit & Gitleaks`** : contrôle des vulnérabilités (`npm audit --audit-level=moderate`) et scan intégral du code et de l'historique Git via `Gitleaks`.
