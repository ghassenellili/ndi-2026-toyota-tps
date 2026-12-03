# 🏛️ Le Musée des Réussites de l'Humanité (2006–2046) — Usine Logicielle TPS (`X-Mind`)

> **Sujet National Nuit de l'Info 2026 (20e édition) :** *Le musée des réussites de l'Humanité (2006 à 2046)*  
> **Défi Partenaire :** *Développez façon TPS — Hub UPHF / INSA Hauts-De-France / Toyota Motor Manufacturing France (TMMF)*  
> **Équipe :** `X-Mind`

---

## 🌍 Vision du Projet : De retour de 2046

De retour d'un voyage en **2046**, l'équipe **X-Mind** conçoit le **Musée des Réussites de l'Humanité (2006–2046)** — un musée numérique ouvert à toutes et tous mettant en lumière quarante ans de progrès humains :

- **Salles thématiques** : *Climat & Énergie*, *Santé & Vivant*, *Solidarité & Droits*, *Sciences & Espace*, *Numérique Responsable*.
- **Expositions permanentes & éphémères** et **Collections insolites** (ex. *La Tour de Babel des 47 Chargeurs Obsolètes*, *Arche Botanique Lunaire*).
- **Visites guidées sur mesure & Accessibilité universelle** : filtrage par salle, budget temps, expositions permanentes/éphémères et dispositifs d'inclusion (*FALC / Facile à lire et à comprendre*, *Audio-description*, *Langue des signes*, *Maquettes tactiles*).

---

## 🏭 Fabriqué selon le Toyota Production System (TPS)

Chaque fonctionnalité du musée est produite dans une **usine logicielle Zero-Defect** :
- **Jidoka (Arrêt au premier défaut)** : chaîne CI/CD stricte (ESLint `0 warning`, TypeScript strict, SonarCloud Quality Gate `A/A/A`).
- **Kaizen & Heijunka** : livraisons atomiques régulières, dette technique à `0 min` et **100 % de couverture de tests unitaires** (`Vitest` + `LCOV`).
- **Poka-Yoke & DevSecOps** : validation stricte des entrées via `Zod`, audit `Trivy` / `npm audit` (`0 vulnérabilité`) et détection de secrets `Gitleaks`.

---

## 🏗️ Architecture Modulaire (Clean / Hexagonale)

```text
.
├── .github/workflows/
│   ├── appeler-tps-challenge.yml               # Appel officiel Usine Qualité Toyota (X-Mind)
│   └── ci-tps.yml                              # Garde-fous PR : Jidoka, Kaizen 100%, Gitleaks
├── src/
│   ├── domain/
│   │   ├── museum/
│   │   │   ├── exhibit.ts                      # Modèle & règles des réussites 2006–2046
│   │   │   └── guided-tour.ts                  # Générateur de visites guidées accessibles
│   │   └── quality-gate.ts                     # Règles Jidoka / Andon de l'usine logicielle
│   ├── services/
│   │   ├── museum/
│   │   │   └── museum-curator.service.ts       # Catalogue 2006–2046, décennies & collections insolites
│   │   ├── in-memory-inspection.repository.ts
│   │   └── kaizen-inspection.service.ts
│   ├── interface/
│   │   ├── andon-controller.ts
│   │   ├── demo-session.ts
│   │   ├── env-config.ts
│   │   └── metrics-validator.ts                # Validation Poka-Yoke (Zod)
│   └── index.ts                                # API publique du Musée & de l'usine TPS
└── tests/                                      # Suite Vitest miroir (100 % Stmts/Branch/Funcs/Lines)
```

---

## 🚀 Commandes Rapides

```bash
# Installer les dépendances
npm install

# Exécuter la démonstration
npm start

# Générer un aperçu HTML accessible du Musée
npm run build:museum

# Vérifier toute la Quality Gate locale (Lint 0 warning + Types + Coverage 100% + Build)
npm run quality-gate
```
