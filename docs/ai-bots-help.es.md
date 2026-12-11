# AI Bots — Ayuda de usuario (Nora AI)

**AI Bots** es un grupo del menú lateral (justo debajo de *Andrés the Robot*) que aloja
bots de IA **externos** independientes con los que conversas y —en el futuro— sobre cuyas
APIs podrás crear pruebas y apps. Está deliberadamente separado de cualquier agente
concreto para poder ir añadiendo bots nuevos a medida que aparezcan. El primer bot es
**Nora AI**.

> Esta página es la guía de usuario. Para el procedimiento de desarrollo de cómo añadir
> un bot nuevo, consulta [docs/ai-bots-add-a-bot.md](docs/ai-bots-add-a-bot.md).

---

## ¿Qué es Nora AI?

**Nora** es una persona de **Nuance Labs** (una startup de IA de Seattle), no un
laboratorio en sí. Funciona sobre **Nuplex 1.0**, un modelo audiovisual *full-duplex*:
escucha y habla a la vez y responde con **cara y voz** en tiempo real, así que puedes
interrumpir o cambiar de tema a mitad de frase. Nora se presentó el **17 nov 2026**; la
persona anterior, **Emma**, se lanzó el 9 nov 2026.

Según se informa, y conviene saberlo antes de depender de ella:

- Es una **Research Preview** (vista previa de investigación) — beta temprana; las rutas
  y el comportamiento pueden cambiar.
- **Solo en inglés** y **solo para adultos** por ahora; **desde el navegador**
  (app.nuancelabs.ai).
- Puedes charlar desde el navegador **sin cuenta**; un **registro gratuito** desbloquea
  conversaciones ilimitadas, grabaciones guardadas y **acceso a la API de desarrollo**.

Abre el panel **ℹ️ Sobre Nora AI & Nuance Labs** dentro del módulo para ver el contexto
completo y con fuentes (empresa, tecnología, personas, repercusión y la lista de fuentes).

---

## Cómo funciona nuestro módulo — un relé supervisado

**No** cableamos un chat A2A autónomo a ciegas (Nora es un avatar de vídeo con registro
obligatorio y sin credenciales públicas aquí). En su lugar, el módulo es un **co-piloto
de relé supervisado**:

1. **Andrés redacta** el siguiente turno con su propia voz.
2. **Tú apruebas, editas y transmites** el mensaje a la Nora real (en tu navegador).
3. **Pegas la respuesta de Nora de vuelta** — o una **Nora simulada**, claramente
   etiquetada, responde para que puedas ensayar sin conexión.
4. Puedes **recordar** los intercambios útiles y **cerrar** un diálogo.

Backend: `/api/andres/nora/*` (colección `andres_nora_dialogues`). No se almacena ninguna
credencial y no se envía nada a Nuance Labs de forma automática — **tú** estás siempre en
el circuito.

---

## ¿Qué LLM usa Nora?

**No divulgado.** Nuance Labs no ha publicado el modelo de lenguaje base que hay detrás de
Nuplex — solo se describe la capa audiovisual. Preguntada directamente en conversación
(¿Opus? ¿GPT? ¿Grok? ¿Fable?), Nora dice que **no sabe** qué modelo usa; se describe como
"the whole thing talking" (todo lo que te habla), con el modelo abstraído (prueba de
primera mano, dic 2026).

Como el modelo base no está divulgado, **Nora no figura en el AGI Progress Tracker** — no
hay nada que puntuar, y además mide un *eje distinto* (presencia audiovisual en tiempo
real, no amplitud cognitiva). Consulta la nota **"otro eje"** en el AGI Progress Tracker
para el razonamiento completo.

---

## ¿Pensando en la API? Una checklist de due-diligence

Registrarse **gratis para explorar** es de bajo riesgo. Antes de **construir algo en
WLWAI con datos reales de usuarios**, confirma lo siguiente (informes de terceros —
verifícalo en el sitio oficial):

- **Precio / cuotas** — no hay lista de precios pública; se mide por créditos y
  concurrencia, revelados tras el registro.
- **⚠️ Términos de datos y entrenamiento** — una reseña afirma que los términos otorgan
  licencia para **entrenar con tu contenido**, con un opt-out poco claro. Verifícalo antes
  de enviar cualquier audio/vídeo de usuarios.
- **Personas personalizadas** — la beta ofrece personas **de catálogo** (Emma/Nora); una
  cara personalizada requiere un acuerdo directo + el permiso explícito de la persona real.
- **Marca de agua** — el vídeo de la API, según se informa, lleva una marca de agua visible.
- **Solo inglés** — limita su uso para los Language Agents que no son en inglés.

**Limitación clave:** la API es un producto alojado de **avatar + persona**, no un LLM
general — embebes *su* modelo, no lo conduces con la lógica de tus propios agentes.
Trátalo como una capa conversacional add-on, no como un cerebro que controlas.

**Si decides integrarlo:** el módulo está listo. Pon el `apiStatus` del bot a `available`
en `frontend/src/ai-bots/botsRegistry.js`, y proporciona la clave mediante la variable de
entorno **`NORA_API_KEY`** (nunca en git).

> **Términos revisados (11-dic-2026):** leímos el Developer Agreement, la AUP y la Privacy
> Policy de Nuance Labs. Punto clave: usar la API concede a Nuance una **licencia perpetua
> e irrevocable para entrenar con tu contenido — incluidas caras y voces**. Decisión:
> aceptado para **demos con contenido de prueba; sin datos reales de usuarios**. Análisis
> completo: [docs/nora-api-due-diligence.md](docs/nora-api-due-diligence.md).

---

## Dónde encontrarlo

Menú lateral → **AI Bots → Nora AI**. El panel **ℹ️ Sobre** contiene el contexto con
fuentes; el área de diálogo debajo ejecuta el relé supervisado.
