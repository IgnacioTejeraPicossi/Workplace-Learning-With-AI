# Prompt Managers — Ayuda

Los **Prompt Managers** te permiten **guardar, editar y probar los prompts** que hay detrás
de los agentes de la plataforma — una biblioteca de prompts por agente — para que puedas
ajustar cómo se comporta un agente sin tocar código.

> Esta página es la guía de usuario. Backend: `/api/prompts/*`.

---

## Qué hace

- **Biblioteca de prompts por agente.** Cada agente tiene su propio conjunto de prompts
  guardados que puedes explorar.
- **CRUD completo.** Crear, leer, actualizar y borrar prompts:
  - `GET /api/prompts/{agent}` — listar los prompts de un agente
  - `POST /api/prompts/{agent}` — añadir un prompt nuevo
  - `PUT /api/prompts/{agent}/{prompt_id}` — editar uno
  - `DELETE /api/prompts/{agent}/{prompt_id}` — eliminar uno
- **Prueba-previsualización.** `POST /api/prompts/{agent}/test` ejecuta un prompt para que
  **veas su salida antes de comprometerte** con él — itera con seguridad.

---

## Por qué es útil

- Ajusta el tono, la estructura o las salvaguardas de un agente en un solo sitio, y mantén
  **versiones/variantes** una al lado de otra.
- Separa el **contenido del prompt** de la lógica de la aplicación, para que personas no
  desarrolladoras puedan mejorar los agentes.
- El formato de almacenamiento y los flujos de CRUD/prueba se mantienen **estables**, así
  que los prompts guardados siguen funcionando entre actualizaciones.

---

## Dónde encontrarlo

Barra lateral → el área de **Prompt Managers**. Elige un agente, abre su lista de prompts,
edita o añade un prompt, y usa **Test** para previsualizar el resultado antes de guardar.

---

## Limitaciones honestas

- Un prompt solo cambia el comportamiento de **ese agente** — no es un ajuste global.
- La **prueba-previsualización** muestra una ejecución; los modelos de lenguaje varían entre
  ejecuciones, así que prueba un prompt varias veces antes de confiar en él.
- Borrar un prompt es permanente para la biblioteca de ese agente — guarda una copia de los
  que quizá quieras recuperar.
