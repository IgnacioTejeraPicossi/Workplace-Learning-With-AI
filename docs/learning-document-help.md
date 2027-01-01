# Learning Document Library — User Help

The **Learning Document Library** is where you **access and manage the documents you've
analyzed** with the Document Analyzer. It's the saved-library view: **search, filter and
organize** your analyzed documents so you can come back to them as study material.

> This page is the user-facing guide. It's the "learning" companion of the Document
> Analyzer. Backend: `/api/document-analyzer/get-saved-analyses`,
> `/api/document-analyzer/delete-analysis/{id}`.

---

## What it does

- **Browse your saved analyses** — every document you've run through the Document Analyzer,
  kept under your account (`/api/document-analyzer/get-saved-analyses`).
- **Search and filter** the library to find a specific document or topic.
- **Organize and clean up** — revisit an analysis or delete ones you no longer need
  (`/api/document-analyzer/delete-analysis/{id}`).

It pairs with the **Documents Analyzer** (which produces the analyses) and the **Agentic RAG
Documents** view (which manages the more advanced, cited RAG analyses).

---

## Where to find it

Sidebar → **Document Analyzer → Learning Document**. It fills up as you analyze documents.

---

## Honest limitations

- It's a **library of what you've already analyzed** — if you haven't analyzed any
  documents yet, it will be empty.
- Saved analyses are stored under your account, so you need to be **signed in** to see your
  own library.
