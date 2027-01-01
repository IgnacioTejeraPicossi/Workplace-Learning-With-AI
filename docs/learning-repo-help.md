# Learning Repository — User Help

The **Learning Repository** turns the repositories you've analyzed (with the Repository
Analyzer) into **structured learning material**: it builds **study modules**, **generates
quizzes**, and tracks your **learning progress** — so a codebase analysis becomes something
you can actually study and be tested on.

> This page is the user-facing guide. It's the "learning" companion of the Repository
> Analyzer. Backend: `/api/create-learning-module`, `/api/generate-quiz`,
> `/api/learning-modules`, `/api/saved-analyses`.

---

## What it does

- **Convert analysis → study module.** Take a saved repository analysis and
  **create a comprehensive learning module** from it (`/api/create-learning-module`).
- **Generate quizzes.** Produce a **quiz** from the material to test your understanding
  (`/api/generate-quiz`).
- **Track progress.** Your learning modules are saved (`/api/learning-modules`) and your
  progress through them is tracked.
- **Manage material.** Browse saved analyses (`/api/saved-analyses`), view Cursor-AI docs
  (`/api/cursor-ai-docs`), and clean up or delete old items.

---

## Where to find it

Sidebar → **Repository Analyzer → Learning Repository**. You'll get the most out of it after
you've analyzed at least one repository, since it builds modules from those analyses.

---

## Honest limitations

- It depends on **existing repository analyses** — with nothing analyzed yet there's no
  source material to turn into modules.
- Study modules and quizzes are **AI-generated** and depend on the configured AI provider
  (see API Configuration); review them before relying on them.
