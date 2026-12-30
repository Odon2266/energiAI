# EnergiAI

Plateforme MLOps de prédiction de consommation électrique (kWh) et de détection d'anomalies, conteneurisée avec Docker.

## Fonctionnalités
- **Prédiction de consommation** à partir de l'heure, du jour, du mois, du statut week-end, de la température et de la consommation précédente.
- **Détection d'anomalies** avec explication textuelle des pics ou écarts inhabituels.
- **Dashboard web** moderne (React, Vite, Tailwind CSS).
- **API REST** performante avec FastAPI et modèles entraînés (`.pkl`).

## Stack technique
- **Backend** : Python 3.10, FastAPI, Uvicorn, modèles ML (`.pkl`)
- **Frontend** : React, Vite, Tailwind CSS, Nginx
- **Conteneurisation** : Docker & Docker Compose
- **Déploiement** : Render (API) & Vercel (Frontend)

## Structure du projet
```text
energiAI/
├── backend/            # API FastAPI et modèles ML
├── frontend/           # Interface React (Vite) + Nginx
└── docker-compose.yml  # Orchestration locale
