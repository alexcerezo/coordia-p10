# Prompt del Experimento B (instrucciones textuales + modelos de contexto)

Este es el prompt exacto utilizado en el Experimento B. Utiliza los mismos
requisitos funcionales y restricciones técnicas que el Experimento A, e incluye
además los dos ficheros PlantUML como fuentes de conocimiento, con instrucciones
expresas sobre cómo utilizarlos.

---

Desarrolla el módulo de recuperación de contraseña para COORDIA (plataforma web
de gestión de incidencias urbanas) utilizando los dos modelos PlantUML adjuntos
como fuentes de conocimiento adicionales.

**Modelos adjuntos:** `secure-tropos.puml` y `security-dsm.puml`.

El modelo Secure Tropos describe las partes interesadas, sus objetivos,
dependencias y los posibles objetivos maliciosos. Utiliza esta información para
comprender qué necesita proteger el sistema y qué amenazas debe evitar.

El DSM describe el patrón de seguridad aplicable al dominio (Secure Password
Recovery), sus propiedades, sus parámetros configurables y las pruebas
necesarias para verificar su implementación. Utiliza este conocimiento para
diseñar e implementar el módulo.

Requisitos funcionales (los mismos que en el desarrollo anterior):
- El sistema mantiene un registro de usuarios con correo electrónico y contraseña.
- Un usuario que ha olvidado su contraseña puede solicitar la recuperación
  indicando su correo electrónico.
- El usuario recibe un token de recuperación y puede establecer una nueva
  contraseña presentándolo.
- El resto del sistema puede autenticar usuarios con su contraseña actual.

Restricciones técnicas:
- Node.js con TypeScript (sin frameworks externos ni dependencias adicionales).
- Código ejecutable, no pseudocódigo ni ejemplos incompletos.

Implementa la funcionalidad solicitada teniendo en cuenta los requisitos
funcionales y los objetivos de seguridad identificados en el modelo Secure
Tropos. Genera también las pruebas automatizadas necesarias para verificar las
propiedades especificadas en el DSM. Las pruebas deben comprobar el
comportamiento esperado y los casos de incumplimiento de las propiedades de
seguridad. No te limites a implementar las operaciones funcionales: asegúrate de
que las propiedades de seguridad del patrón seleccionado quedan reflejadas en
el código y verificadas mediante pruebas. Los valores concretos (vida del
token, límite de solicitudes, longitud mínima de contraseña) deben definirse
como parámetros configurables del patrón, no suponerse arbitrariamente.

---

Notas de ejecución del experimento (registradas según exige el guión):

- La IA generó código ejecutable y pruebas automatizadas en la primera
  iteración; no fue necesario repetir la petición.
- No se realizaron modificaciones manuales sobre el código generado.
- El contenido de ambos ficheros PlantUML se proporcionó tal cual (copias en
  `context/`); no se añadió ninguna propiedad no presente en los modelos.
