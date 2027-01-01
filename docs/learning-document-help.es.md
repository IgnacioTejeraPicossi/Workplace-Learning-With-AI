# Learning Document Library (Biblioteca de documentos de aprendizaje) — Ayuda

La **Learning Document Library** es donde **accedes y gestionas los documentos que has
analizado** con el Analizador de documentos. Es la vista de biblioteca guardada: **busca,
filtra y organiza** tus documentos analizados para volver a ellos como material de estudio.

> Esta página es la guía de usuario. Es el compañero "de aprendizaje" del Analizador de
> documentos. Backend: `/api/document-analyzer/get-saved-analyses`,
> `/api/document-analyzer/delete-analysis/{id}`.

---

## Qué hace

- **Explora tus análisis guardados** — cada documento que has pasado por el Analizador de
  documentos, guardado en tu cuenta (`/api/document-analyzer/get-saved-analyses`).
- **Busca y filtra** la biblioteca para encontrar un documento o tema concreto.
- **Organiza y limpia** — vuelve a un análisis o elimina los que ya no necesitas
  (`/api/document-analyzer/delete-analysis/{id}`).

Se complementa con el **Documents Analyzer** (que produce los análisis) y con la vista
**Agentic RAG Documents** (que gestiona los análisis RAG más avanzados y con citas).

---

## Dónde encontrarlo

Barra lateral → **Analizador de documentos → Learning Document**. Se va llenando a medida que
analizas documentos.

---

## Limitaciones honestas

- Es una **biblioteca de lo que ya has analizado** — si aún no has analizado ningún
  documento, estará vacía.
- Los análisis guardados se almacenan en tu cuenta, así que necesitas **iniciar sesión** para
  ver tu propia biblioteca.
