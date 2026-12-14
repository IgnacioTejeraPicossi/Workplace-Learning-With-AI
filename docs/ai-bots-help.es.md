# AI Bots — Ayuda (Nora AI)

**AI Bots** es un grupo de la barra lateral (justo debajo de *Andrés the Robot*) que aloja
bots de IA **externos** e independientes a los que te conectas, con los que conversas y —en
el futuro— contra cuyas APIs construirás tests y apps. Está deliberadamente separado de
cualquier agente concreto para poder añadir nuevos bots según aparezcan. El primer bot es
**Nora AI**.

> Esta página es la guía de usuario. Para la receta de desarrollador de añadir un bot nuevo,
> ver [docs/ai-bots-add-a-bot.md](docs/ai-bots-add-a-bot.md).

---

## ¿Qué es Nora AI?

**Nora** es una persona de **Nuance Labs** (una startup de IA de Seattle), no un laboratorio
en sí. Corre sobre **Nuplex 1.0**, un modelo audiovisual *full-duplex*: escucha y habla a la
vez y responde con **cara y voz** en tiempo real, así que puedes interrumpir o cambiar de
tema a media frase. Nora se presentó el **17 nov 2026**; la persona anterior, **Emma**, se
lanzó el 9 nov 2026.

Reportado, y conviene saberlo antes de confiar en ella:

- Es una **Research Preview** — beta temprana; rutas/comportamiento pueden cambiar.
- **Solo inglés** y **solo adultos** por ahora; **basada en navegador** (app.nuancelabs.ai).
- Puedes chatear desde el navegador **sin cuenta**; un **registro gratuito** desbloquea
  conversaciones ilimitadas, grabaciones guardadas y **acceso a la API de desarrollador**.

Abre el panel **ℹ️ About Nora AI & Nuance Labs** dentro del módulo para el contexto
completo y con fuentes (empresa, tecnología, personas, recepción y la lista de fuentes).

---

## Cómo funciona nuestro módulo — un relé supervisado

**No** cableamos un chat A2A autónomo a ciegas (Nora es un avatar de vídeo con registro
obligatorio y sin credenciales públicas aquí). En su lugar, el módulo es un **co-piloto de
relé supervisado**:

1. **Andrés redacta** el siguiente turno con su propia voz.
2. **Tú apruebas, editas y lo transmites** a la Nora real (en tu navegador).
3. **Pegas la respuesta de Nora de vuelta** — o una **Nora simulada** claramente etiquetada
   responde para que ensayes sin conexión.
4. Puedes **recordar** intercambios útiles y **cerrar** un diálogo.

Backend: `/api/andres/nora/*` (colección `andres_nora_dialogues`). No se guardan
credenciales, y no se envía nada a Nuance Labs automáticamente — **tú** estás siempre en el
bucle.

---

## Modo avatar en vivo (beta)

El módulo tiene **dos modos**, conmutables arriba:

- **🤝 Relé supervisado** (por defecto) — el co-piloto basado en pegar descrito arriba; nada
  sale de esta app automáticamente.
- **🎭 Avatar en vivo (beta)** — una **conversación en tiempo real** con la cara y la voz de
  Nora por WebRTC, usando la API Nuance Live. Tu backend acuña un token de sesión de corta
  vida con la clave secreta `NORA_API_KEY` (la clave nunca llega al navegador). **Solo
  contenido demo / de prueba.** Cada conversación **gasta créditos** mientras corre (~10/día
  en el plan beta, de uno en uno); un **corte automático** y un **panel de créditos** te
  ayudan a no excederte. Nora puede usar cuatro tools — **consultar los docs de esta
  plataforma**, **búsqueda web en vivo**, el **AGI Progress Tracker** y **mostrar una
  tarjeta** en tu pantalla — y cada conversación se guarda en una **bitácora de práctica**
  que puedes revisar o borrar (revisar no gasta créditos).

### 🔐 ¿Qué se guarda y qué se envía? (el panel de transparencia del módulo)

El modo Live muestra un panel **"¿Qué se guarda y qué se envía?"**; aquí está completo:

- **🟢 Se queda en esta plataforma (solo texto).** La bitácora de práctica guarda **solo
  texto**: el transcript de Nora, tu prompt, qué tools usó, si la cámara estaba activa (un
  indicador sí/no) y las horas. **Ni audio, ni vídeo, ni imágenes.** Vive en la base de
  datos de esta app (`nora_live_sessions`) bajo tu cuenta, y puedes borrar cualquier
  entrada.
- **🔴 Se envía a Nuance Labs (sus servidores).** Para generar el avatar, el **audio de tu
  micrófono —y el vídeo de tu cámara si está activa— se transmiten en directo a Nuance
  Labs** (el avatar corre en su nube, no en tu PC). Según sus términos de desarrollador,
  esto (**tu voz, y tu cara cuando la cámara está activa**) **puede conservarse y usarse para
  entrenar sus modelos**. Apagar la cámara quita tu **cara**, pero tu **voz se sigue
  enviando**. Para **cero exposición biométrica**, usa el modo **Relé supervisado** (texto).

### ¿Puedo usar mi propia cara o voz?

**No — no con la API actual** (confirmado contra la doc en vivo de Nuance, dic 2026):

- **Cara propia:** su FAQ responde *"Can I use my own avatar?"* con **"Not currently."** El
  set de caras está fijo a los tres personajes integrados (**Sam**, **Sonia**, **Mira**).
- **Voz propia:** *"Can I bring my own voice?"* → **"Not currently."** Que "Sonia tiene su
  propia voz" solo significa una voz **integrada** distinta (Sam y Mira comparten una),
  **no** que puedas aportar la tuya. El `persona_id` solo elige cuál de las tres se usa.
- **Clonar** *tu* voz es una capacidad aparte de WLWAI (**Voicebox**, en los Agentes de
  Idiomas) y **no** puede inyectarse en el avatar de Nuance — son experiencias separadas.

### Por qué Nora tiene un tool de docs y búsqueda web en vivo

El avatar de Nora corre en la nube de Nuance, pero el modelo tras él **no tiene acceso
propio a internet en vivo** — responde con su **conocimiento entrenado** (un corte fijo, no
divulgado) más tu prompt. La propia doc de Nuance lo confirma: las únicas tools integradas
son `stay_quiet`, `end_call` y `call_time`, la búsqueda web figura como *"bring your own"*,
y con las tools desactivadas la persona responde *"only from its prompt, what it knows and
its built-in tools"*. Así que para responder sobre **actualidad** o sobre **esta
plataforma**, la app debe darle un tool que resuelve su propio backend:

- **Consulta de docs WLWAI** (`wlwai_knowledge`) → busca en el corpus de ayuda de la
  plataforma (RAG), para que cite tus módulos reales en vez de improvisar.
- **Búsqueda web en vivo** (`web_search`) → hace una búsqueda real en DuckDuckGo en nuestro
  backend (`/api/web-search-ai`) y devuelve una respuesta con fuentes, dándole datos
  **posteriores a su corte / en tiempo real** que su modelo entrenado no puede conocer.

"En la nube" solo significa *dónde corre*, no que navegue la web. Estas tools son justo el
patrón **"bring in knowledge"** que recomienda Nuance — y son lo que la hace realmente útil
aquí.

---

## ¿Qué LLM usa Nora?

**No divulgado.** Nuance Labs no ha publicado el modelo de lenguaje base tras Nuplex — solo
se describe la capa audiovisual. Preguntada directamente en conversación (¿Opus? ¿GPT?
¿Grok? ¿Fable?), Nora dice que **no sabe** qué modelo usa; se describe como "el conjunto
hablando", con el modelo abstraído (prueba de primera mano, dic 2026).

Como el modelo subyacente no se divulga, **Nora no se coloca en el AGI Progress Tracker** —
no hay nada que puntuar, y mide un *eje distinto* (presencia audiovisual en tiempo real, no
amplitud cognitiva). Ver la nota **"Different axis"** del AGI Progress Tracker para el
razonamiento completo.

---

## ℹ️ Sobre Nora AI y Nuance Labs (panel de contexto)

El módulo también muestra un panel plegable **«Sobre Nora AI y Nuance Labs»**. Es **contexto
recopilado de cobertura pública** (según se informa; fiabilidad variable) — **solo
informativo, no una afirmación de esta app** — parafraseado y con crédito a sus fuentes. En
resumen:

- **La empresa:** una startup de IA con sede en Seattle, según se informa fundada a
  principios de 2025, que construye modelos fundacionales audiovisuales para conversar cara a
  cara.
- **La tecnología — Nuplex 1.0:** un modelo *«full-duplex»* (escucha y habla a la vez,
  responde con rostro además de voz); hay una API para desarrolladores en beta.
- **Emma y Nora:** dos personas — Emma (9 nov 2026) y Nora (17 nov 2026); desde el navegador,
  y según se informa **solo para adultos y solo en inglés**.
- **Modelo y repercusión:** el LLM base no está divulgado (ver arriba); Nora se volvió viral
  en TikTok, desatando un debate sobre privacidad y realismo «perturbador».

El panel (viñetas, aviso y la nota ℹ️ sobre «Nora AI Pro») está disponible en **inglés,
español y noruego**; los enlaces de fuentes se muestran tal cual.

---

## ¿Pensando en la API? Una checklist de due-diligence

Registrarse **gratis para explorar** es de bajo riesgo. Antes de **construir algo en WLWAI
con datos reales de usuario**, confirma esto (informes de terceros — verifica en el sitio
oficial):

- **Precios / cuotas** — no hay lista pública de precios; medido por créditos +
  concurrencia, revelado tras el registro.
- **⚠️ Términos de datos y entrenamiento** — una reseña afirma que los términos conceden
  licencia para **entrenar con tu contenido**, con un opt-out poco claro. Verifica antes de
  enviar cualquier audio/vídeo de usuario.
- **Personas personalizadas** — la beta ofrece solo personas **de stock** (Sam/Sonia/Mira);
  la doc en vivo confirma que **no puedes** usar tu propia cara o voz ("Not currently"). Ver
  *"¿Puedo usar mi propia cara o voz?"* arriba.
- **Marca de agua** — el vídeo de la API, al parecer, lleva una marca de agua visible.
- **Solo inglés** — limita el uso para los Agentes de Idiomas no ingleses.

**Limitación clave:** la API es un producto **avatar + persona** alojado, no un LLM general
— incrustas *su* modelo, no lo gobiernas con la lógica de tus propios agentes. Trátalo como
una capa conversacional añadida, no un cerebro que controles.

**Si decides integrar:** el módulo está listo. Pon el `apiStatus` del bot a `available` en
`frontend/src/ai-bots/botsRegistry.js`, y aporta la clave mediante la variable de entorno
**`NORA_API_KEY`** (nunca commiteada a git).

> **Términos revisados (2026-12-11):** leímos el Developer Agreement, la AUP y la Privacy
> Policy de Nuance Labs. Punto clave: usar la API concede a Nuance una **licencia perpetua e
> irrevocable para entrenar con tu contenido — caras y voces incluidas**. Decisión: aceptado
> para **demos solo con contenido de prueba; sin datos reales de usuario**. Análisis
> completo: [docs/nora-api-due-diligence.md](docs/nora-api-due-diligence.md).

---

## Dónde encontrarlo

Barra lateral → **AI Bots → Nora AI**. El panel **ℹ️ About** lleva el contexto con fuentes;
el área de diálogo debajo ejecuta el relé supervisado.
