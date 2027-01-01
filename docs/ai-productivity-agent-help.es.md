# Agente de Productividad de IA — Ayuda

El **Agente de Productividad de IA** convierte un **brief de investigación o análisis
competitivo en un conjunto de tareas accionables para el equipo**, y puede **despacharlas**
a tus herramientas (Jira, Slack, Sheets) a través de un agente de ejecución n8n / OutSystems.
Es un Agente Item centrado en cerrar la brecha entre "investigamos esto" y "el trabajo ya
está asignado".

> Esta página es la guía de usuario. Backend: `/api/productivity/*`.

---

## Qué hace

1. **Entrada de investigación.** Pega un brief de investigación, o indica una URL y deja que
   el agente la analice (`POST /api/productivity/analyze-url`). También puede tomar análisis
   guardados de Agentic-RAG.
2. **Generar tareas.** A partir de esa entrada produce **varias tareas priorizadas** (p. ej.
   "Revisar y priorizar hallazgos", con detalles y un responsable sugerido).
3. **Despacho (ejecución).** El panel **Enviar al Agente n8n/OutSystems**
   (`POST /api/productivity/dispatch`) envía las tareas a **Jira** (como incidencias),
   **Slack** (como mensajes) y **Sheets**, de modo que la investigación se convierte en
   trabajo real y rastreable con ejecución de nivel empresarial.

Es el hermano de productividad del **Agente de Cumplimiento de IA** (que convierte una
*política* en riesgos y ejecuta vía OutSystems); este convierte *investigación* en *tareas*.

---

## Dónde encontrarlo

Barra lateral → **Agentes Item → Agente de Productividad de IA**. Proporciona un brief o una
URL, revisa las tareas generadas y usa el panel de despacho para enviarlas a tus
herramientas.

---

## Limitaciones honestas

- **El despacho necesita las integraciones configuradas.** El envío a Jira / Slack / Sheets
  pasa por el agente n8n / OutSystems; sin esos destinos configurados, puedes generar tareas
  pero no ejecutarlas.
- Las tareas generadas son **sugerencias de IA** — revisa y ajusta responsables y
  prioridades antes de despachar.
- La calidad del análisis de URL depende de la página y del proveedor de IA configurado.
