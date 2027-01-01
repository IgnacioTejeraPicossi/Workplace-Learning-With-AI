# Arquitectura Empresarial — Ayuda

El módulo de **Arquitectura Empresarial (EA)** te permite **modelar, analizar y transformar
tu panorama de TI** — capacidades de negocio, aplicaciones y procesos — con **control de
procesos**, un **mapa de calor** de riesgo y **análisis de impacto**. Es el módulo de
modelado estructurado (distinto de *EA Second Brain*, que es un vigilante de IA continuo
sobre un portafolio de EA).

> Esta página es la guía de usuario. Backend: `/api/ea/*`.

---

## Las entidades principales

- **Capacidades de negocio** — lo que el negocio es capaz de hacer.
- **Aplicaciones** — los sistemas de tu panorama.
- **Procesos** — cómo fluye el trabajo, con un ciclo de estados (Borrador, etc.).

El Resumen muestra los recuentos de cada una más los **Elementos de alto riesgo**, acciones
rápidas (Crear proceso, Añadir aplicación, Definir capacidad, **Inicializar datos de
demostración**) y elementos recientes.

## Las pestañas

- **Resumen (Overview)** — panel con las estadísticas clave y acciones rápidas.
- **Procesos** — crea y gestiona procesos (filtra por estado).
- **Aplicaciones** — el catálogo de aplicaciones.
- **Capacidades** — el catálogo de capacidades de negocio.
- **Mapa de calor (Heatmap)** — un mapa visual de riesgo/cobertura del panorama.
- **Análisis de impacto (Impact Analysis)** — rastrea cómo un cambio en un elemento afecta a
  los demás.
- **Análisis de riesgo con IA (AI Risk Analysis)** — evaluación de riesgos asistida por IA
  sobre la arquitectura (ver la guía de Análisis de riesgo con IA).
- **Diseñador de procesos (Process Designer)** — diseña un proceso visualmente.
- **Gestor de catálogos (Catalog Manager)** — gestiona los catálogos subyacentes
  (capacidades, aplicaciones, procesos).

---

## Dónde encontrarlo

Barra lateral → **Arquitectura Empresarial** (EA Dashboard, Process Designer, Catalog
Manager). ¿Primera vez? Usa **Inicializar datos de demostración** en el Resumen para poblar
un panorama de ejemplo que puedas explorar.

---

## Limitaciones honestas

- El modelo es **tan completo como los datos que introduzcas** (o los datos de demo que
  cargues) — el análisis de impacto y el mapa de calor reflejan lo que hay en los catálogos.
- El **Análisis de riesgo con IA** depende del proveedor de IA configurado (ver Configuración
  de API).
- Este es el banco de trabajo de modelado; para un vigilante de IA continuo y consciente del
  portafolio usa **EA Second Brain**.
