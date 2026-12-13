# Security Center — Ayuda

El **Security Center** es el panel de **privacidad y seguridad** de la propia app: muestra
qué datos guarda la plataforma sobre ti, te deja controlarlos y explica cómo está protegida
la app. Trata sobre *tus* datos en esta app — no es un escáner de otros sistemas.

> Esta página es la guía de usuario. Es un módulo del frontend (`frontend/src/security/`).

---

## Las secciones

- **🖥️ Instalación local** — cómo ejecutar la plataforma **localmente / autoalojada**, para
  que tus datos se queden en tu propia máquina.
- **🗑️ Borrado automático de datos** — configura que los datos se **borren automáticamente**
  tras un periodo, para que nada perdure más de lo que quieras.
- **📊 Tus datos** — una vista clara de **qué guarda la app sobre ti**, sin sorpresas.
- **🛡️ Anonimización de datos** — **enmascara o elimina datos personales** (nombres,
  correos, teléfonos, IDs, etc.) de un texto antes de procesarlo o compartirlo.
- **🔒 Información de seguridad** — cómo protege la app los datos (las medidas de seguridad
  realmente en uso).
- **📡 Monitorización en tiempo real** — una vista en vivo de la actividad relevante para la
  seguridad.

---

## En qué es honesto

El Security Center está escrito para ser **veraz sobre lo que está y no está en uso**:
describe las protecciones **reales** que emplea la app y **no** reclama certificaciones
externas formales que no tiene. El objetivo es la transparencia y el control del usuario, no
el marketing.

> Punto débil conocido: la regla de números de teléfono del anonimizador puede ser
> demasiado ávida y a veces etiqueta otros identificadores (tarjeta/SSN/IP) como teléfono —
> señalado para refinar.

---

## Dónde encontrarlo

Barra lateral → **Security Center**. Empieza por **Tus datos** para ver qué se guarda, luego
usa **Anonimización de datos** antes de compartir texto, y **Borrado automático de datos**
para fijar una ventana de retención.

---

## Limitaciones honestas

- Gobierna los datos y ajustes de **esta app** — no es un escáner de seguridad de propósito
  general para otros sistemas (eso es el módulo de aprendizaje **Cybersecurity**, aparte).
- El **anonimizador se basa en reglas** (coincidencia de patrones), así que revisa su
  salida en textos sensibles en vez de confiar a ciegas.
