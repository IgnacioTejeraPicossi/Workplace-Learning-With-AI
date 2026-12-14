# Tavus Multilingüe — Ayuda (AI Bots)

**Tavus Multilingüe** es el **segundo bot** del hub **AI Bots**, debajo de **Nora AI**.
Es un **avatar de vídeo en tiempo real** (Tavus CVI) con el que puedes **hablar por voz** —
y, a diferencia de Nora (solo inglés), entiende y responde en **noruego, español e inglés**.
Esa es su razón de ser: un compañero multilingüe.

> Alcance: **solo contenido de demo/prueba.** El plan gratuito incluye solo **~20–25 minutos
> de conversación**, así que haz llamadas cortas. Tu micrófono se transmite a Tavus para
> mover el avatar; la cámara queda **desactivada por defecto**.

## Cómo funciona — tu clave nunca sale del servidor

Mismo esquema de 3 partes que Nora Live:

- **Tu navegador** se une a la sala del avatar por **WebRTC** (el SDK de Daily, cargado desde
  un CDN en tiempo de ejecución — sin instalar npm).
- **Tu backend** (`/api/tavus/*`) guarda la clave secreta **`TAVUS_API_KEY`**, crea la
  conversación y puede terminarla. **La clave nunca llega al navegador.**
- **Tavus** ejecuta el avatar (una *cara*) + la persona (un *PAL*) y el medio en tiempo real.

Fundamentado en la doc de Tavus: crear = `POST https://tavusapi.com/v2/conversations`
(cabecera `x-api-key`) → devuelve un `conversation_url` (sala de Daily) y un `room_url`
(página de sala alojada). Terminar = `POST .../v2/conversations/{id}/end`.

## Uso

1. Elige **idiomas** — las fichas están ordenadas y el **primero abre** la conversación
   (p. ej. `1. Noruego`). Puedes activar varios (`["no","es","en"]`).
2. Ajusta **Autocorte tras** (3 / 5 / 10 min). ⚠️ El tope — y el **cobro** — **empiezan al
   crear la conversación** (el avatar espera en la sala), *no* al unirte, así que **únete
   enseguida** y no elijas un tope demasiado corto.
3. (Avanzado) añade una línea de **contexto / instrucciones** y un **saludo personalizado** —
   se usan cuando no hay una persona (PAL) personalizada configurada.
4. **Iniciar conversación** → permite el **micrófono** → cuando el reproductor incrustado
   muestre "Are you ready to join?", pulsa **Join**. El reproductor de Tavus/Daily puede
   pedir una vez más permiso de micro/cámara.
5. **Colgar** al terminar (esto también detiene el cobro antes).

Siempre hay un enlace **"↗ Abrir la sala en vivo"** como respaldo sin SDK (abre la sala de
Tavus en una pestaña nueva) por si el embed dentro de la app está bloqueado.

## Qué se guarda — el registro de práctica

Cada conversación se guarda en un **registro de práctica** (sin créditos). Guarda **solo
metadatos**: el/los **idioma(s)**, la **persona** usada, las **horas de inicio/fin y la
duración**, y el motivo de finalización. **No se guarda audio, ni vídeo, ni transcripción.**
Las entradas viven bajo tu cuenta (`tavus_sessions`) y puedes borrar cualquiera.

## Créditos y plan gratuito

- El plan gratuito incluye solo **~20–25 minutos de conversación en total** (no por llamada),
  sin tarjeta y **sin cargo automático** al agotarse (solo recibirías un error).
- **El cobro cuenta desde la creación hasta el fin** (mínimo 30 s, redondeo a 6 s), incluida
  la espera — así que sé ágil y cuelga al terminar.
- Para seguir más allá de los minutos gratis elegirías tú mismo un plan de pago en
  `platform.tavus.io/app/billing`.

## Configuración (owner)

1. Alta (desarrollador): `https://maker.tavus.io/auth/sign-up?is_developer=true`
2. Crea una clave en **`https://maker.tavus.io/dev/api-keys`**.
3. Ponla en el entorno del backend como **`TAVUS_API_KEY`** (nunca la subas a git).
   Opcionalmente define `TAVUS_FACE_ID` (una cara de catálogo como `r4b03c679d42`) o
   `TAVUS_PAL_ID` (una persona que hayas creado, que posee el prompt/voz).
4. Haz un **reinicio completo del backend** (un reload no relee el fichero de entorno).

Si al crear una conversación aparece un `400` sobre cara/PAL, crea un **PAL** en el portal de
Tavus y define `TAVUS_PAL_ID`. La UI muestra el mensaje exacto de Tavus.

## Límites honestos

- La **doble confirmación de micro/cámara** viene del reproductor incrustado de Daily/Tavus
  (iframe anidado) y no se puede eliminar del todo desde nuestro lado.
- Una **cara de catálogo sola** puede necesitar un **PAL** en algunas cuentas para una
  persona completa.
- Es un **servicio de terceros aparte** — **no** está operado ni avalado por esta plataforma,
  y es para **contenido de prueba únicamente**.
