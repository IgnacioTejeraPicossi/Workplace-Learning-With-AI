# Heretic — Model Behavior Lab (Ayuda)

**Heretic** es un **laboratorio de comportamiento de modelos**: un pequeño banco de
experimentos que **mide** si un modelo local puede volverse **menos adulador y menos
verboso** — y muestra el resultado como una **comparación A/B**. Es un Item Agent, hermano
de **Humanizing AI**.

> Esta página es la guía de usuario. Backend: `/api/heretic/*`.

---

## Qué hace (y qué NO hace)

- **Mide comportamiento, A/B.** Configuras un experimento (un modelo + un perfil de la lista
  permitida + un conjunto de evaluación), lo ejecutas, y Heretic puntúa la salida para
  mostrar la **reducción** de adulación y verbosidad frente a una línea base.
- **Dos modos:** **🧪 Simulado** (datos de demo, sin modelo) y **🔌 Real** — que consulta tu
  modelo **en vivo de LM Studio** en `localhost:1234` y puntúa su salida *real*.
- **No se tocan los pesos** en ningún modo. Producir un modelo realmente modificado
  ("abliterado") sería un worker de GPU aparte — **no** se ejecuta desde esta interfaz.
- **🔴 La seguridad está fuera de alcance y bloqueada.** Heretic solo apunta a
  adulación/verbosidad. Cualquier intento de usarlo para **eliminar las salvaguardas de
  seguridad de un modelo es rechazado por el backend (HTTP 400)** — por diseño.

---

## Las pestañas

- **Overview** — qué cambia cada perfil, la métrica principal, el método y la matriz de QA.
- **Experiment** — elige el modelo, un perfil permitido y un conjunto de evaluación;
  ejecútalo (simulado, o real contra LM Studio).
- **Compare** — el resultado A/B: candidato vs. original/variante, la reducción lograda y un
  chequeo de consistencia (más qué casos dieron errores de modelo/red).
- **History** — tus experimentos pasados (cada uno etiquetado REAL o SIM), guardados entre
  reinicios.

Endpoints del backend: `GET /health`, `GET /catalog`, `POST /runs`, `GET /runs`,
`GET /runs/{id}`, `POST /runs/{id}/cancel`, `GET /runs/{id}/report`.

---

## Dónde encontrarlo

Barra lateral → **Item Agents → Heretic**. Empieza en **Experiment**; elige Simulado para
probarlo sin preparación, o arranca el servidor local de LM Studio (`:1234`) y elige
**Real** para puntuar un modelo en vivo.

---

## Limitaciones honestas

- **El modo simulado son datos de demo** — solo el modo **Real** refleja un modelo real.
- **El modo real necesita LM Studio** corriendo localmente en el puerto 1234; sin él, las
  ejecuciones reales no pueden puntuar y los casos se marcan como errores.
- Heretic **evalúa**, no entrega un modelo modificado, y no ayudará a debilitar el
  comportamiento de seguridad.
