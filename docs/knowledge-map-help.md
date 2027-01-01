# Map of Knowledge (Knowledge Map) — User Help

The **Map of Knowledge** is an **interactive visualization of your learning journey**.
It plots the topics you are learning as nodes on a zoomable, pannable map, groups them
into **knowledge clusters**, and layers **mastery analytics** and **AI-powered
recommendations** on top so you can see where you are strong, where the gaps are, and
what to learn next.

> This page is the user-facing guide. Backend: `/api/knowledge-map/*`.

---

## What it does

- **Visual map of your topics.** Each topic is a node; **node size reflects your mastery
  level** (larger = higher mastery) and **colour reflects the knowledge cluster** it
  belongs to. You can **zoom** (controls, mouse wheel, or double-click to reset), **pan**
  (click and drag), and **center** on the visible nodes.
- **Knowledge clusters.** Topics are grouped into clusters such as *Programming &
  development*, *AI & machine learning*, *Development tools*, *Web technologies*, *Data &
  analytics*, *Leadership & management*, *Business & sales*, *Communication skills*,
  *Conflict resolution* and *AI fundamentals*. Each cluster shows its topic count and
  average mastery %.
- **Search & filter.** Search topics by name and filter by **category** and by **mastery
  level** (low &lt;30%, medium 30–70%, high &gt;70%), with a live "showing X of Y topics" count.
- **Node detail.** Click a node to see its cluster, difficulty and current mastery, and a
  progress panel (lessons completed, simulations completed, recommended next).

---

## Advanced Mastery Analytics

A panel with three tabs and a **7d / 30d / 90d** time range:

- **Overview** — Key Performance Indicators: **Average Mastery**, **Daily Learning Rate**,
  **Learning Consistency**, plus the improvement over the selected range.
- **Trends** — a **Mastery Progression Timeline** and your **Top Improving Topics**.
- **Insights** — plain-language insights on your **consistency**, **learning velocity**,
  and **smart recommendations** for what to focus on next.

---

## AI-Powered Recommendations

- Personalized suggestions based on your **learning vector** and **mastery gaps**: a
  Learning Profile (share of topics at low / medium / high mastery) and a ranked list of
  **Top Recommendations** tagged HIGH / MEDIUM / LOW priority.
- Each recommendation can show a **score breakdown**: mastery priority, **vector
  proximity**, learning continuity, and a cluster bonus that add up to the final score.
- **Suggested Learning Paths** — ordered sequences of topics with an estimated number of
  hours and a topic count, so you can follow a coherent route rather than random topics.

---

## Where to find it

Sidebar → **Map of Knowledge**. It loads your topics and clusters automatically; sign in
so it can load *your* mastery and personalized recommendations.

---

## Data sources / endpoints

- `GET /api/knowledge-map/topics` — the topic catalog (nodes).
- `GET /api/knowledge-map/clusters` — the cluster definitions and colours.
- `GET /api/knowledge-map/user/{uid}` — your mastery scores and progress.
- `GET /api/knowledge-map/recommendations/{userId}` — your ranked recommendations and paths.
- Optional live web lookups use `/api/web-search-ai`.

---

## Honest limitations

- The map and analytics are **personalized** — recommendations, paths and the improving-
  topics list only become meaningful **after you complete some lessons, simulations and
  tests**; with no activity yet the panels show empty-state messages.
- Mastery is derived from your recorded learning activity in this app, not an external
  certification.
- Node size and recommendation scores are **relative signals** to guide study focus, not a
  formal grade.
