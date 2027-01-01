# AgentOps Studio — Ayuda

**AgentOps Studio** es el **laboratorio unificado de flujos de trabajo con IA** de la
plataforma: un lugar para **diseñar, simular y ejecutar flujos de software inteligentes**, y
para **explorar el catálogo de todos los agentes de la plataforma** en un solo sitio. Es la
cabina operativa que acompaña a los Agentes Item individuales.

> Esta página es la guía de usuario. Backend: `/api/agentops`.

---

## Las pestañas

- **📚 Catálogo de Agentes (Agent Catalog)** *(por defecto)* — un índice único, dirigido por
  datos, de **todos los agentes de la plataforma**, cada uno con una breve descripción de lo
  que hace. Se genera a partir de los ficheros de configuración de los agentes, así que los
  agentes nuevos aparecen automáticamente. Ejemplos que encontrarás: AI Compliance Agent, AI
  Productivity Agent, Red Cross Web QA, Enonic Red Cross, Humanizing AI, Self-Correcting
  Loop, Self-Simulating Reality Agent, Andrés el Robot, los verticales del AI Agent Bridge
  (Sales, Attention, Telco Ops, GRC, Council, Ops Efficiency, ATM V&V), EA Second Brain y
  Agent Security. Úsalo para descubrir para qué sirve cada agente.
- **📊 Resumen (Overview)** — un panel que resume el estudio y su actividad.
- **🧪 Prompt Lab** — experimenta con prompts y compara salidas antes de integrarlos en un
  flujo.
- **📋 Playbook** — define y ejecuta un **playbook de agente multipaso** (por ejemplo
  *Fetch → Extract → Summarize*) que produce un artefacto como un resumen de una página en
  Markdown.
- **🔄 Catálogo de Flujos (Flow Catalog)** — **flujos** reutilizables de principio a fin (por
  ejemplo *investigación web → extracción → informe con LM Studio*) que ejecutas como una
  unidad.
- **🏃 Ejecuciones (Runs)** — el **historial de ejecución** de tus playbooks y flujos.
- **⚙️ Ajustes (Settings)** — configuración del estudio.

---

## Dónde encontrarlo

Barra lateral → **Agentes Item → AgentOps Studio**. Abre en el **Catálogo de Agentes** para
que explores todos los agentes primero.

---

## Limitaciones honestas

- AgentOps Studio **orquesta y cataloga**; los agentes individuales que lista tienen su
  propio módulo y su propio alcance.
- Algunos flujos apuntan a un modelo **LM Studio local** (`localhost:1234`); esos pasos
  necesitan ese servidor local en marcha.
- El Catálogo de Agentes refleja los agentes configurados actualmente en la plataforma — es
  un mapa, no una garantía de que cada agente listado esté completamente aprovisionado en tu
  entorno.
