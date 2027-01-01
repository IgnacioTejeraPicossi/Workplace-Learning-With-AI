# Learning Repository (Repositorio de aprendizaje) — Ayuda

El **Learning Repository** convierte los repositorios que has analizado (con el Analizador de
repositorios) en **material de aprendizaje estructurado**: construye **módulos de estudio**,
**genera cuestionarios** y sigue tu **progreso de aprendizaje** — de modo que el análisis de
un código se convierte en algo que puedes estudiar y sobre lo que puedes examinarte.

> Esta página es la guía de usuario. Es el compañero "de aprendizaje" del Analizador de
> repositorios. Backend: `/api/create-learning-module`, `/api/generate-quiz`,
> `/api/learning-modules`, `/api/saved-analyses`.

---

## Qué hace

- **Convertir análisis → módulo de estudio.** Toma un análisis de repositorio guardado y
  **crea un módulo de aprendizaje completo** a partir de él (`/api/create-learning-module`).
- **Generar cuestionarios.** Produce un **cuestionario** a partir del material para poner a
  prueba tu comprensión (`/api/generate-quiz`).
- **Seguir el progreso.** Tus módulos de aprendizaje se guardan (`/api/learning-modules`) y
  se rastrea tu progreso en ellos.
- **Gestionar el material.** Explora análisis guardados (`/api/saved-analyses`), consulta los
  docs de Cursor-AI (`/api/cursor-ai-docs`), y limpia o elimina elementos antiguos.

---

## Dónde encontrarlo

Barra lateral → **Analizador de repositorios → Learning Repository**. Le sacarás más partido
después de analizar al menos un repositorio, ya que construye los módulos a partir de esos
análisis.

---

## Limitaciones honestas

- Depende de **análisis de repositorio existentes** — sin nada analizado todavía no hay
  material de origen que convertir en módulos.
- Los módulos de estudio y cuestionarios se **generan con IA** y dependen del proveedor de IA
  configurado (ver Configuración de API); revísalos antes de confiar en ellos.
