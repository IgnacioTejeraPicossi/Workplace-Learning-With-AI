# Cybersecurity — Ayuda

El módulo **Cybersecurity** es un banco de trabajo de aprendizaje y gestión de
seguridad: amenazas, controles, vulnerabilidades, cumplimiento, simulacros de
incidentes y una base de conocimiento fundamentada. Lo encuentras en la barra lateral
bajo **Cybersecurity**.

Todo es **educativo, neutral respecto a fabricantes y fundamentado** — el contenido está
curado, parafraseado y con fuentes citadas, y los paneles siguen funcionando sin conexión
(datos semilla estáticos) cuando no hay un modelo en vivo disponible.

## Las pestañas

- **📊 Dashboard** — la puntuación de riesgo, los KPIs de postura y las vulnerabilidades recientes; una acción «Run Scans».
- **🤖 Agent Security** — riesgos específicos de los agentes de IA y el uso de herramientas.
- **🛡️ Threat Library** — el catálogo de amenazas (tríada CIA) más la referencia curada **Top Cyber Attacks** (cómo funciona cada ataque y cómo defenderse).
- **⚛️ Quantum & PQC** — el informe cuántico / post-cuántico (ver abajo).
- **🧰 Tools & Frameworks** — herramientas de seguridad y los marcos tras los controles.
- **📈 Posture & Risk** — puntuaciones por dominio de NIST CSF 2.0 y la postura a lo largo del tiempo.
- **🔍 Vulnerabilities** — resultados de escaneo (npm-audit, pip-audit, secret-scan) con severidades.
- **👨‍🏫 Secure Coding Coach** — micro-lecciones prácticas de codificación segura.
- **📋 Compliance Tracker** — estado de controles en NIST CSF, ISO 27001, CIS y OWASP (editable, persistido).
- **🚨 Incident Drills** — escenarios tipo tabletop paso a paso con feedback de buenas prácticas.
- **📚 Knowledge** — una base de conocimiento de ciberseguridad con búsqueda.
- **🛰️ Threat Intel (live)** — una captura fresca y citada «IA + Internet» de noticias recientes de amenazas.

## ⚛️ Cuántica y Post-Cuántica (la pestaña nueva)

Añadida en diciembre de 2026 tras el susto del mercado por «la cuántica rompe Bitcoin».
La pestaña es deliberadamente **honesto-correctiva**: cuenta la historia real *y* desmonta
los mitos, fundamentada en un RAG web con cada afirmación citada.

**La conclusión con la que abre:** el miedo del mercado es real; una ruptura técnica
inminente no lo es. Hoy ningún ordenador cuántico rompe Bitcoin ni la criptografía
general, y la IA es un acelerador de investigación — no un motor de descifrado. Pero las
estimaciones de qubits siguen cayendo, el «harvest-now, decrypt-later» es un riesgo real,
y migrar a los estándares post-cuánticos de NIST/NSA es la respuesta racional. Trátalo
como un **plazo de agilidad criptográfica, no un apocalipsis**.

Qué cubre la pestaña:

- **El evento de mercado de diciembre de 2026** (fechado, citado): Bitcoin tocó mínimos de
  ~2 años por el miedo cuántico; ~$200.000M se evaporaron del mercado cripto en un día. El
  detonante fue el *miedo*, no una ruptura demostrada — un aviso de la NSA urgiendo acelerar
  la migración post-cuántica (2-dic), la revelación de Anthropic de una debilidad
  **teórica** en la matemática post-cuántica hallada con modelos de IA no publicados (1-dic,
  «sin amenaza real inmediata») y avisos del sector tecnológico.
- **Los tres «256 bits» distintos** — la corrección central. El titular confunde tres cosas
  muy diferentes:
  - **ECC-256 / secp256k1** (asimétrica; las *firmas* de Bitcoin) — la exposición real, rota
    por el **algoritmo de Shor** en un cuántico grande y tolerante a fallos.
  - **AES-256** (cifrado simétrico) — **segura**; Grover solo la reduce a ~128 bits.
  - **SHA-256** (hashing / minería de Bitcoin) — **segura**; solo una aceleración cuadrática menor.
- **Mito vs. realidad** — p. ej. «la IA ya puede descifrar claves de 256 bits» (no — los LLM
  no revientan claves por fuerza bruta; el hallazgo real fue teórico y sobre los algoritmos
  *de reemplazo*), y «post-cuántico solo significa claves de más de ~380 bits» (no — es
  *matemática distinta*: ML-KEM/ML-DSA de retículos y SLH-DSA basado en hash, junto a AES-256
  y SHA-384/512 en NSA CNSA 2.0).
- **La exposición concreta de Bitcoin** — gastar revela tu clave pública para siempre;
  ~6–6,4 millones de BTC (~30% del suministro) están en direcciones con clave pública
  expuesta. Hoy ningún cuántico puede hacerlo; propuestas como **BIP-361** retirarían las
  firmas vulnerables.
- **El fix** — los estándares post-cuánticos: **NIST FIPS 203 (ML-KEM)**, **204 (ML-DSA)**,
  **205 (SLH-DSA)** y **NSA CNSA 2.0** (ML-KEM + ML-DSA + AES-256 + SHA-384/512), cuyo primer
  hito de compras para sistemas de seguridad nacional es **2027**.
- **Un panel en vivo** — una captura fresca «IA + Internet» de las últimas noticias
  cuánticas/PQC, porque este campo se mueve rápido.

**De dónde salen los datos:** el informe lo sirve el backend
(`GET /api/cyber/quantum/briefing`) como semilla estática y con fuentes, así que funciona
sin conexión; el panel en vivo usa el servicio compartido de búsqueda web. Las cifras de
mercado varían según la fuente — están etiquetadas como tales y conviene contrastarlas con
proveedores de datos financieros antes de fiarse.

## 🤖 ARTEX — ataques de IA agéntica (Threat Library + Knowledge)

Añadido en enero de 2027 tras el **aviso FLASH del FBI (FLASH-20261113-001, nov-2026)** que
alertó de que actores maliciosos han *weaponizado* **ARTEX**. Aparece en dos sitios: una
tarjeta de **Top Cyber Attacks** (clase *IA / Agéntica*, severidad Crítica) en la **Threat
Library**, y un artículo completo de **Knowledge**, *"ARTEX: Defending Against Agentic-AI
Attacks"* (categoría *threats*). El contenido está parafraseado y con fuentes citadas (FBI,
Microsoft, CrowdStrike, Sophos, Illumio).

**Qué es ARTEX:** un **framework ofensivo / de pentest de IA agéntica** de código abierto —
*no* una familia de malware. El agente de IA corre en la infraestructura del propio atacante
y dirige la intrusión, **entregando** malware (p. ej. un troyano de acceso remoto) por el
camino. Automatiza toda la cadena de ataque — reconocimiento → explotación → escalada de
privilegios — a **velocidad de máquina**, con algunas intrusiones llegando a acceso
privilegiado en **menos de tres horas**. Weaponizado desde ~agosto de 2026 contra objetivos
de finanzas, sanidad, gobierno, tecnología y defensa.

**Punto honesto clave (Microsoft):** ARTEX **no introduce técnicas nuevas** — ejecuta las
*conocidas* más rápido y sin descanso. Así que los fundamentos siguen valiendo; solo hay que
**automatizarlos**, porque no puedes teclear más rápido que una máquina.

**Cómo defenderse (lo que recomienda el módulo):**

- **Reducir e inventariar la superficie de ataque externa ya** (la principal recomendación
  del FBI); restringir interfaces de admin / cloud / backup a redes de confianza.
- **Limitar la tasa (rate-limit) de APIs de alto impacto** y **devolver errores genéricos** —
  sin stack traces, errores SQL ni rutas internas a usuarios no autenticados (alimentan el
  reconocimiento del agente).
- **Mínimo privilegio + proteger credenciales y secretos de aplicación**; alertar sobre
  adiciones de credenciales y actividad app-only anómala.
- **Detectar por comportamiento, no solo por firmas** — ráfagas rápidas de peticiones
  variadas y progresión entre fases a velocidad de máquina; usar señuelos / honeytokens para
  alerta temprana (los indicadores de IP/dominio del FBI son históricos — corrobóralos antes
  de bloquear).
- **Contener a velocidad de máquina** con aislamiento automático EDR/XDR, preservando primero
  la evidencia.
- **Ejecutar ejercicios de red-team periódicos** para comprobar que la detección y la
  contención automática realmente se disparan bajo presión a velocidad de máquina.

**Resumen en una línea:** ARTEX *weaponiza* técnicas *conocidas* a velocidad de máquina —
defensa = reducir exposición, endurecer APIs, proteger credenciales, detectar por
comportamiento y automatizar la contención.

## Preguntar al AI Study Companion

También puedes preguntar al asistente de ayuda de la app (AI Study Companion) cosas como
«¿cuál es la amenaza cuántica para Bitcoin?» o «¿es AES-256 cuántico-seguro?» — responde
fundamentado en este documento de ayuda.

## Idiomas y configuración

La interfaz del módulo sigue el idioma de la app (inglés, español, noruego). Las etiquetas
de pestaña están traducidas; el contenido del informe se sirve en inglés como fuente de
verdad. No hace falta una clave aparte — usa la configuración compartida de la app (API Config).
