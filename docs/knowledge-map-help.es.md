# Mapa del conocimiento (Knowledge Map) — Ayuda

El **Mapa del conocimiento** es una **visualización interactiva de tu trayectoria de
aprendizaje**. Representa los temas que estás aprendiendo como nodos en un mapa con zoom y
desplazamiento, los agrupa en **clústeres de conocimiento** y añade encima **analíticas de
dominio** y **recomendaciones con IA**, para que veas dónde eres fuerte, dónde están tus
lagunas y qué aprender a continuación.

> Esta página es la guía para el usuario. Backend: `/api/knowledge-map/*`.

---

## Qué hace

- **Mapa visual de tus temas.** Cada tema es un nodo; el **tamaño del nodo refleja tu nivel
  de dominio** (más grande = mayor dominio) y el **color refleja el clúster de
  conocimiento** al que pertenece. Puedes hacer **zoom** (controles, rueda del ratón o doble
  clic para reiniciar), **desplazarte** (clic y arrastrar) y **centrar** en los nodos
  visibles.
- **Clústeres de conocimiento.** Los temas se agrupan en clústeres como *Programación y
  desarrollo*, *IA y machine learning*, *Herramientas de desarrollo*, *Tecnologías web*,
  *Datos y analítica*, *Liderazgo y gestión*, *Negocio y ventas*, *Habilidades de
  comunicación*, *Resolución de conflictos* y *Fundamentos de IA*. Cada clúster muestra su
  número de temas y el dominio medio %.
- **Búsqueda y filtros.** Busca temas por nombre y filtra por **categoría** y por **nivel de
  dominio** (bajo &lt;30%, medio 30–70%, alto &gt;70%), con un contador en vivo "mostrando X de
  Y temas".
- **Detalle del nodo.** Haz clic en un nodo para ver su clúster, dificultad y dominio
  actual, y un panel de progreso (lecciones completadas, simulaciones completadas, siguiente
  recomendado).

---

## Analíticas avanzadas de dominio

Un panel con tres pestañas y un rango temporal **7d / 30d / 90d**:

- **Resumen (Overview)** — Indicadores clave: **Dominio medio**, **Ritmo diario de
  aprendizaje**, **Constancia de aprendizaje**, y la mejora en el rango elegido.
- **Tendencias (Trends)** — una **línea temporal de progresión del dominio** y tus **temas
  con mayor mejora**.
- **Ideas (Insights)** — análisis en lenguaje claro sobre tu **constancia**, tu **velocidad
  de aprendizaje** y **recomendaciones inteligentes** sobre en qué enfocarte.

---

## Recomendaciones con IA

- Sugerencias personalizadas basadas en tu **vector de aprendizaje** y tus **lagunas de
  dominio**: un Perfil de aprendizaje (proporción de temas en dominio bajo / medio / alto) y
  una lista ordenada de **recomendaciones principales** etiquetadas como prioridad ALTA /
  MEDIA / BAJA.
- Cada recomendación puede mostrar un **desglose de puntuación**: prioridad por dominio,
  **proximidad de vector**, continuidad de aprendizaje y una bonificación de clúster que
  suman la puntuación final.
- **Rutas de aprendizaje sugeridas** — secuencias ordenadas de temas con una estimación de
  horas y un número de temas, para seguir un recorrido coherente en lugar de temas sueltos.

---

## Dónde encontrarlo

Barra lateral → **Mapa del conocimiento**. Carga tus temas y clústeres automáticamente;
inicia sesión para que cargue *tu* dominio y tus recomendaciones personalizadas.

---

## Fuentes de datos / endpoints

- `GET /api/knowledge-map/topics` — el catálogo de temas (nodos).
- `GET /api/knowledge-map/clusters` — las definiciones de clústeres y colores.
- `GET /api/knowledge-map/user/{uid}` — tus puntuaciones de dominio y progreso.
- `GET /api/knowledge-map/recommendations/{userId}` — tus recomendaciones y rutas ordenadas.
- Las búsquedas web opcionales usan `/api/web-search-ai`.

---

## Limitaciones honestas

- El mapa y las analíticas son **personalizados** — las recomendaciones, rutas y la lista de
  temas con mejora solo cobran sentido **después de completar lecciones, simulaciones y
  tests**; sin actividad todavía, los paneles muestran mensajes de estado vacío.
- El dominio se deriva de tu actividad de aprendizaje registrada en esta app, no de una
  certificación externa.
- El tamaño de nodo y las puntuaciones de recomendación son **señales relativas** para guiar
  el foco de estudio, no una nota formal.
