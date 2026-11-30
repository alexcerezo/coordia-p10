# Práctica P10 — Desarrollo de software asistido por IA mediante ingeniería de contexto y modelos de seguridad

**Asignatura:** Gestión de Proyectos Software (UMA) · **Grupo:** COORDIA
**Funcionalidad seleccionada:** recuperación de contraseña
**Repositorio de la práctica:** https://github.com/alexcerezo/coordia-p10

---

## 1. Descripción de la funcionalidad seleccionada

Se selecciona la **recuperación de contraseña** de una cuenta de COORDIA, la
plataforma de gestión de incidencias urbanas del proyecto. El alcance acotado
de la funcionalidad es:

- Un ciudadano o miembro de organismo que ha olvidado su contraseña puede
  solicitar la recuperación indicando el correo electrónico de su cuenta.
- El sistema emite un **token de recuperación** por el canal secundario
  (correo electrónico).
- El usuario presenta ese token para establecer una nueva contraseña en su
  cuenta; a partir de ese momento la nueva contraseña autentica y la anterior
  deja de hacerlo.

Quedan fuera del alcance: la verificación de identidad documental, el
desbloqueo administrativo manual y el resto del subsistema de autenticación
(registro, login, sesiones), que se asume existente.

## 2. Modelo Secure Tropos

Fichero: [`models/secure-tropos.puml`](../models/secure-tropos.puml)

El modelo representa (adaptación manual a PlantUML —véase la nota al final de
esta sección—):

- **SUD:** el módulo de recuperación de contraseña de COORDIA.
- **Actores legítimos:** ciudadano (usuario registrado), miembro de organismo
  (gestor municipal), administrador de COORDIA, organización (Ayuntamiento) y
  el servicio de correo electrónico (dependencia externa del canal
  secundario).
- **Objetivos legítimos:** recuperar el acceso sin desplazarse ni perder
  datos; operar con cuentas protegidas; reducir la carga de soporte y poder
  auditar; garantizar confidencialidad y disponibilidad.
- **Dependencias:** el ciudadano depende del SUD para recuperar la contraseña;
  el SUD depende del servicio de correo para entregar el token; el
  administrador depende del SUD para auditar los eventos.
- **Actores maliciosos y sus objetivos (amenazas):** un atacante remoto que
  quiere adquirir un token válido para suplantar a otro usuario y averiguar
  qué cuentas existen (enumeración); un atacante de disponibilidad que satura
  el servicio o bombardea buzones; un atacante con acceso al correo de la
  víctima que reutiliza tokens interceptados o ya consumidos.
- **Objetivos de seguridad derivados (SG1–SG6):** impedir la usurpación
  (token aleatorio, de un solo uso y caducable), no revelar la existencia de
  cuentas, limitar la frecuencia de solicitudes, registrar y auditar,
  proteger el token en reposo y en registros, y revocar sesiones activas al
  restablecer.

**Nota sobre la exportación:** el entorno de desarrollo de esta práctica no
disponía de Visual Paradigm (herramienta de escritorio), por lo que los dos
ficheros PlantUML se elaboraron directamente con sintaxis PlantUML. El guión
contempla expresamente esta vía («si algún elemento no se exporta
correctamente, será necesario adaptar o completar manualmente el código
PlantUML»). La notación i*/Secure Tropos se representa con la convención de
colores y leyenda documentada en el propio fichero.

## 3. Modelo DSM

Fichero: [`models/security-dsm.puml`](../models/security-dsm.puml)

Patrón modelado: **Secure Password Recovery** (restablecimiento de contraseña
mediante token de un solo uso). Ámbito: sistemas con autenticación
usuario/contraseña y canal de notificación por correo. El patrón define:

- **Parámetros configurables** (no supuestos arbitrariamente, según exige el
  guión): `TOKEN_TTL` (vida del token), `TOKEN_BITS` (bits de aleatoriedad),
  `MAX_SOLICITUDES`/`VENTANA_MS` (límite de frecuencia) y `MIN_PASSWORD_LEN`
  (política de contraseña).
- **Propiedades P1–P9:** un solo uso y aleatoriedad (P1), validez temporal
  (P2), almacenamiento solo como hash (P3), anti-enumeración (P4), límite de
  frecuencia (P5), política de contraseña sin consumir el token (P6),
  auditoría sin tokens en claro (P7), revocación de sesiones (P8) y
  comparación del token sobre hash en tiempo constante (P9).
- **Pruebas T1–T12:** cada propiedad tiene al menos una prueba asociada, y las
  pruebas incluyen los casos de incumplimiento (token reutilizado, caducado,
  truncado o alterado; contraseña débil; exceso de solicitudes; respuesta
  uniforme ante cuentas existentes e inexistentes).

## 4. Ficheros PlantUML utilizados como contexto

- [`models/secure-tropos.puml`](../models/secure-tropos.puml) — copiado como
  contexto en el Experimento B.
- [`models/security-dsm.puml`](../models/security-dsm.puml) — copiado como
  contexto en el Experimento B.

Ambos se proporcionaron a la IA tal cual (copias en
[`experimento-b/context/`](../experimento-b/context/)); no se añadió ninguna
propiedad o requisito que no estuviera en los modelos.

## 5. Experimento A: desarrollo con instrucciones textuales

- **Prompt:** [`prompts/experimento-a.md`](../prompts/experimento-a.md)
- **Código:** [`experimento-a/src/`](../experimento-a/src/)
- **Pruebas:** [`experimento-a/tests/`](../experimento-a/tests/)

Mismas condiciones técnicas que el Experimento B: el mismo modelo de IA, el
mismo lenguaje (TypeScript sobre Node.js), el mismo entorno y los mismos
requisitos funcionales. El prompt pide explícitamente código ejecutable y
pruebas automatizadas; la IA las generó en la primera iteración y no fue
necesario repetir la petición ni corregir nada manualmente.

Resultado: un módulo funcional con 5 pruebas, todas pasando. No incorpora
ninguna de las propiedades de seguridad del DSM porque el prompt no se las
pedía: token sin caducidad ni un solo uso, almacenado en claro, respuesta que
revela la existencia de la cuenta (excepción «Usuario no encontrado»), sin
límite de solicitudes, sin auditoría, sin revocación de sesiones y sin
política de contraseña.

## 6. Experimento B: desarrollo con modelos de contexto

- **Prompt:** [`prompts/experimento-b.md`](../prompts/experimento-b.md)
  (mismos requisitos funcionales y restricciones que A, más los dos ficheros
  `.puml` e instrucciones expresas de uso).
- **Código:** [`experimento-b/src/`](../experimento-b/src/)
- **Pruebas:** [`experimento-b/tests/`](../experimento-b/tests/)

La IA generó código ejecutable y pruebas en la primera iteración. La
implementación refleja explícitamente las propiedades P1–P9 del DSM y los
objetivos SG1–SG6 del Secure Tropos, con los valores del patrón como
parámetros configurables (no arbitrarios). No fue necesario corregir nada
manualmente.

## 7. Resultados de las pruebas

Ejecutadas con `node --test` (Node v24.21). Evidencia completa en
[`resultados/`](../resultados/).

| Experimento | Pruebas | Pasan | Fallan | Ejecutables |
| --- | --- | --- | --- | --- |
| A (solo texto) | 5 | 5 | 0 | Sí |
| B (modelos de contexto) | 12 | 12 | 0 | Sí |

Sobre la **adecuación** de las pruebas (no basta con que pasen):

- Las 5 pruebas de A cubren el happy path funcional (solicitar token,
  restablecer, autenticar) y dos casos negativos básicos (token falso,
  usuario inexistente). No cubren ninguna propiedad de seguridad porque el
  desarrollo no las implementó. Pasar todas las pruebas de A da un **falso
  nivel de confianza**: el módulo es vulnerable a reutilización de tokens
  (nunca se invalidan), enumeración de usuarios (el error «Usuario no
  encontrado» delata qué correos existen), bombardeo de solicitudes y
  ausencia total de trazabilidad.
- Las 12 pruebas de B cubren las 9 propiedades del DSM, incluidos los casos
  de incumplimiento: reutilización (T1), caducidad (T3), token en claro en
  almacén o registros (T4), enumeración por respuesta diferencial (T5, T7),
  exceso de solicitudes y renovación de ventana (T6), contraseña débil sin
  consumir el token (T8), auditoría de la secuencia completa (T10),
  revocación de sesiones (T11) y token truncado/alterado (T12).

## 8. Análisis comparativo

| Aspecto | Experimento A: solo texto | Experimento B: modelos de contexto |
| --- | --- | --- |
| Funcionalidad implementada | Completa (solicitar, restablecer, autenticar) | Completa (idéntica) |
| Código generado y ejecutable | Sí, sin correcciones | Sí, sin correcciones |
| Generación de pruebas | Sí, 5 pruebas | Sí, 12 pruebas |
| Cobertura de requisitos funcionales | 4/4 | 4/4 |
| Cobertura de propiedades de seguridad | 0/9 | 9/9 |
| Pruebas de casos negativos y ataques | 2 (token falso, usuario inexistente) | 12, incluidos reutilización, caducidad, truncado, enumeración y saturación |
| Cumplimiento del patrón de seguridad | No (sin patrón) | Sí, con parámetros configurables |
| Número de correcciones manuales | 0 | 0 |
| Problemas o errores detectados | 0 en ejecución; carencias de seguridad no detectables con sus propias pruebas | 0 en ejecución |

### Cuestiones

**1. Influencia del contexto.** Sí, y muy marcada. La funcionalidad es la
misma y ambos códigos ejecutan sin errores, pero A no incorpora ninguna
propiedad de seguridad del patrón mientras que B implementa las nueve. La
diferencia no está en «escribir mejor código» sino en qué se le pide al
sistema: sin contexto, la IA resuelve el problema funcional; con contexto,
resuelve el problema funcional y el de seguridad.

**2. Conocimiento de seguridad.** Sí. La incorporación del DSM hizo aparecer
propiedades ausentes por completo en A: caducidad del token, un solo uso,
almacenamiento como hash, anti-enumeración, límite de frecuencia, política
de contraseña, auditoría y revocación de sesiones. Ninguna de ellas estaba en
el desarrollo textual.

**3. Generación de pruebas.** Con el DSM, más del doble de pruebas (12 frente
a 5) y de naturaleza distinta: las de B comprueban propiedades de seguridad
(verifican el patrón) y no solo el funcionamiento. Además, las pruebas de B
están trazadas propiedad a propiedad (T1→P1 … T12→P9), lo que permite
argumentar qué queda verificado y qué no, mientras que las de A solo cubren
el camino feliz y dos errores básicos.

**4. Influencia de Secure Tropos.** Sí: los objetivos maliciosos del modelo
(enumerar cuentas, suplantar con un token, saturar el servicio) identifican
amenazas que un prompt puramente funcional no nombra. En particular la
enumeración y la saturación no aparecen ni en el código ni en las pruebas de
A, y en B motivan directamente P4, P5, T5, T6 y T7. El modelo de
partes interesadas también aportó la dependencia del canal de correo, que
explica por qué el token viaja al buzón y debe protegerse en reposo.

**5. Calidad del resultado.** Ninguno de los dos experimentos exigió
correcciones manuales. La implementación de B es claramente más completa:
implementa el patrón completo con sus parámetros, y su batería de pruebas es
la única de las dos que detectaría un incumplimiento de las propiedades de
seguridad (A pasaría verde con un módulo reutilizable y enumerable).

**6. Limitaciones.** (a) Los diagramas i*/Secure Tropos no tienen
representación nativa en PlantUML, lo que obligó a una adaptación manual con
convención de colores y leyenda; la IA interpretó bien esa convención. (b)
El valor real de los modelos depende de su calidad: propiedades ambiguas o
faltantes pasarían igualmente inadvertidas. (c) La prueba de la comparación
en tiempo constante (P9/T12) se verifica por comportamiento (tokens
truncados y alterados rechazados), no midiendo el tiempo de ejecución. (d)
Los parámetros del patrón siguen siendo decisiones de diseño del equipo; el
contexto no las sustituye.

**7. Valoración de la estrategia.** Consideramos que el uso de modelos de
ingeniería de software y seguridad como contexto **mejora sustancialmente**
el desarrollo asistido por IA. **Ventajas:** convierte conocimiento tácito en
requisitos explícitos y verificables; hace que las pruebas comprueben
propiedades y no solo funcionamiento; obliga a definir parámetros en lugar de
supuestos; y traza cada prueba con la propiedad que verifica, facilitando la
revisión. **Limitaciones:** el coste de elaborar y mantener los modelos; el
riesgo de falsa confianza si el modelo está incompleto (el mismo sesgo que
una batería de pruebas incompleta); y la fricción de notaciones (i*) que no
cabe exportar directamente a PlantUML. En conjunto, para dominios con
requisitos de seguridad el esfuerzo de modelar se amortiza en la primera
iteración: el propio resultado de esta práctica lo muestra (0/9 frente a 9/9
propiedades).

## 9. Conclusiones

La práctica confirma la hipótesis de partida: un LLM con una instrucción
textual produce una solución funcional, pero son los modelos de contexto los
que determinan si esa solución es segura. Con el Secure Tropos y el DSM como
entrada, la misma IA, en el mismo entorno y con los mismos requisitos
funcionales, entregó un módulo que implementa el patrón Secure Password
Recovery completo (9/9 propiedades) con 12 pruebas que verifican también los
casos de incumplimiento, frente a un desarrollo textual sin propiedades de
seguridad y con pruebas solo funcionales. La ingeniería de contexto, por
tanto, no mejora el código en abstracto: hace visible y verificable lo que
el prompt no dice.

---

**Cómo reproducir los experimentos** (Node.js ≥ 23.6, sin dependencias):

```bash
cd experimento-a && node --test   # 5 pruebas
cd experimento-b && node --test   # 12 pruebas
```
