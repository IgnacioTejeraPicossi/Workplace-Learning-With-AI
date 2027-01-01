# Analizador Agentic RAG — Ayuda

El **Analizador Agentic RAG** es el nivel avanzado del Analizador de documentos: hace
**análisis de documentos con agentes inteligentes para razonamiento profundo y respuestas
fundamentadas con citas**. Donde el Analizador de documentos básico resume, Agentic RAG
*recupera, razona y cita* la fuente, de modo que las respuestas se mantienen ancladas en el
documento en lugar de improvisarse.

> Esta página es la guía de usuario. Backend: `/api/agentic-rag/*`.

---

## Qué hace

- **Indexa un documento/conjunto de datos** (`/api/agentic-rag/index`) y **haz preguntas
  fundamentadas** (`/api/agentic-rag/ask`) — las respuestas vuelven con **citas** a los
  pasajes en que se basan.
- **Resume** un documento (`/api/agentic-rag/summarize`).
- **Guarda análisis** (`/api/agentic-rag/save-analysis`) y revísalos luego con métricas de
  calidad y citas.
- **Demo de similitud por embeddings** — una demo integrada de similitud coseno sobre frases
  de ejemplo; puedes editar las frases y los vectores, o cambiar a **embeddings reales
  (servidor)** para ver cómo la recuperación puntúa la similitud. Se conecta con la lección
  "Cómo funcionan los LLM".
- **Conjuntos de datos precargados** — datasets de ejemplo que puedes cargar para probar la
  recuperación y los embeddings sin subir nada.

## Agentic RAG Documents

La vista complementaria **Agentic RAG Documents** te permite **explorar, buscar y gestionar
tus análisis guardados**, cada uno con sus métricas de calidad y citas
(`/api/agentic-rag/get-analyses`, `/api/agentic-rag/delete-analysis/{id}`).

---

## Dónde encontrarlo

Barra lateral → **Analizador de documentos → Agentic RAG Analyzer** (y **Agentic RAG
Documents** para la biblioteca guardada).

---

## Limitaciones honestas

- La calidad de las respuestas depende del **documento que indexes** y del **proveedor de IA
  / embeddings configurado** (ver Configuración de API).
- La demo de embeddings por defecto usa **vectores de juguete** con fines didácticos; activa
  **embeddings reales (servidor)** para una señal de recuperación real.
- Las respuestas fundamentadas citan la fuente — **revisa las citas** para cualquier cosa
  importante en lugar de fiarte solo del resumen.
