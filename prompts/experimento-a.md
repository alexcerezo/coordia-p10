# Prompt del Experimento A (solo instrucciones textuales)

Este es el prompt exacto utilizado en el Experimento A. No se proporcionaron los
modelos Secure Tropos ni DSM, ni se copió su contenido.

---

Desarrolla un módulo de recuperación de contraseña para COORDIA, una plataforma
web de gestión de incidencias urbanas.

El módulo debe permitir que un usuario que ha olvidado su contraseña:

1. Solicite la recuperación indicando su correo electrónico.
2. Reciba un token de recuperación.
3. Utilice ese token para establecer una nueva contraseña en su cuenta.

Requisitos funcionales:
- El sistema mantiene un registro de usuarios con correo electrónico y contraseña.
- Al solicitar la recuperación se genera un token que se asocia al usuario.
- El usuario puede cambiar su contraseña presentando el token.
- El resto del sistema puede autenticar usuarios con su contraseña actual.

Restricciones técnicas:
- Node.js con TypeScript (sin frameworks externos ni dependencias adicionales).
- Código ejecutable, no pseudocódigo ni ejemplos incompletos.
- Genera también las pruebas automatizadas necesarias para verificar su
  funcionamiento, ejecutables con `node --test`.

---

Notas de ejecución del experimento (registradas según exige el guión):

- La IA generó código ejecutable y pruebas automatizadas en la primera
  iteración; no fue necesario repetir la petición.
- No se realizaron modificaciones manuales sobre el código generado.
- El prompt no pide propiedades de seguridad (caducidad, un solo uso,
  anti-enumeración, límite de solicitudes, auditoría, revocación de sesiones,
  política de contraseña ni almacenamiento protegido del token), por lo que el
  resultado refleja únicamente lo pedido. El análisis de las carencias
  resultantes está en el informe (§7 y §8).
