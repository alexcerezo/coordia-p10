# coordia-p10

Práctica P10 de **Gestión de Proyectos Software** (UMA): desarrollo de
software asistido por IA mediante ingeniería de contexto y modelos de
seguridad, aplicado a la recuperación de contraseña de COORDIA.

| Elemento | Ubicación |
| --- | --- |
| Informe de la práctica | [`docs/informe-p10.md`](docs/informe-p10.md) |
| Modelo Secure Tropos | [`models/secure-tropos.puml`](models/secure-tropos.puml) · [render SVG](models/secure-tropos.svg) |
| Modelo DSM | [`models/security-dsm.puml`](models/security-dsm.puml) · [render SVG](models/security-dsm.svg) |
| Prompt Experimento A (solo texto) | [`prompts/experimento-a.md`](prompts/experimento-a.md) |
| Prompt Experimento B (con modelos) | [`prompts/experimento-b.md`](prompts/experimento-b.md) |
| Código y pruebas Experimento A | [`experimento-a/`](experimento-a/) |
| Código y pruebas Experimento B | [`experimento-b/`](experimento-b/) |
| Evidencia de ejecución de pruebas | [`resultados/`](resultados/) |

Funcionalidad seleccionada: **recuperación de contraseña**. Patrón del DSM:
**Secure Password Recovery** (token de un solo uso).

Ejecutar las pruebas (Node.js ≥ 23.6, sin dependencias externas):

```bash
cd experimento-a && node --test   # 5 pruebas · Experimento A
cd experimento-b && node --test   # 12 pruebas · Experimento B
```

Resultado del análisis comparativo en el
[informe (§8)](docs/informe-p10.md): el desarrollo con solo texto no
implementa ninguna de las 9 propiedades de seguridad del patrón; el
desarrollo con Secure Tropos + DSM como contexto implementa las 9 y las
verifica con 12 pruebas que incluyen los casos de incumplimiento.
