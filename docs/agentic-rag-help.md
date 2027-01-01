# Agentic RAG Analyzer — User Help

The **Agentic RAG Analyzer** is the advanced tier of the Document Analyzer: it does
**document analysis with intelligent agents for deep reasoning and grounded answers with
citations**. Where the basic Documents Analyzer summarizes, Agentic RAG *retrieves,
reasons over, and cites* the source so answers stay grounded in the document rather than
improvised.

> This page is the user-facing guide. Backend: `/api/agentic-rag/*`.

---

## What it does

- **Index a document/dataset** (`/api/agentic-rag/index`) and **ask grounded questions**
  (`/api/agentic-rag/ask`) — answers come back with **citations** to the passages they rely
  on.
- **Summarize** a document (`/api/agentic-rag/summarize`).
- **Save analyses** (`/api/agentic-rag/save-analysis`) and review them later with quality
  metrics and citations.
- **Embedding similarity demo** — a built-in cosine-similarity demo over example phrases;
  you can edit the phrases and vectors, or switch to **real embeddings (server)** to see how
  retrieval actually scores similarity. It ties into the "How LLMs Work" lesson.
- **Preloaded datasets** — sample datasets you can load to test retrieval and embeddings
  without uploading anything.

## Agentic RAG Documents

The companion **Agentic RAG Documents** view lets you **browse, search and manage your
saved analyses**, each with its quality metrics and citations
(`/api/agentic-rag/get-analyses`, `/api/agentic-rag/delete-analysis/{id}`).

---

## Where to find it

Sidebar → **Document Analyzer → Agentic RAG Analyzer** (and **Agentic RAG Documents** for
the saved library).

---

## Honest limitations

- Answer quality depends on the **document you index** and the **configured AI / embedding
  provider** (see API Configuration).
- The default embedding demo uses **toy vectors** for teaching; enable **real embeddings
  (server)** for a true retrieval signal.
- Grounded answers cite the source — **check the citations** for anything important rather
  than trusting the summary alone.
