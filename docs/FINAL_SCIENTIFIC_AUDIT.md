# Auditoría científica y económica — 2 de diciembre de 2026

## Dictamen ejecutivo

**PASS WITH LIMITATIONS como observatorio descriptivo; no es una evaluación de impacto ni una priorización validada de inversiones.** La aritmética comprobada es reproducible, pero encontramos afirmaciones económicas que excedían la evidencia. No se concede aprobación exhaustiva ni se afirma ausencia universal de alucinaciones.

Base examinada: main 72e13f7, árbol limpio y sesión anterior cerrada. Codex revisa cambios posteriores de Claude y también corrige su propio trabajo inicial: esto no equivale a revisión institucional o académica independiente. Correcciones nuevas: **PROVISIONAL — SECOND AGENT REVIEW REQUIRED**.

## Hallazgos y antes/después

El registro ECONOMIC_INFERENCE_AUDIT.csv contiene 12 asuntos con gravedad, ubicación, texto original, diagnóstico, evidencia y corrección. Seis HIGH y seis MEDIUM; no se ha demostrado fabricación de datos en el alcance comprobado.

| Antes | Problema | Después |
|---|---|---|
| La mayoría de nuevos empleos viene de empresas existentes | Sin datos de flujos empresariales | Contrastar estructura y encuestar empresas; seguir participantes longitudinalmente |
| La mano de obra es la restricción principal; baja participación es oferta no aprovechada | Ausencia de vacantes, disponibilidad y ajuste por edad | SALM/participación describen poblaciones y periodos diferentes; no identifican restricciones |
| Inversión comprometida / seis proyectos en cartera | Incluye tres terminados y uno aprobado; muestra deliberada | Registros seleccionados del informe, no compromiso ni cartera representativa |
| Alquiler mediano / ingreso mediano | Universos distintos | Ratio eliminado del catálogo y del registro |
| Población por encima de proyecciones = éxito | Escenarios convertidos en metas | Bienestar y acceso según objetivos acordados; diversificar tiene costos |
| Brief sin empresas, SALM, RTA, SEIFA o proyecciones | Contradice la web actual | Generador y brief actualizados; PDF regenerado con cifras nuevas |
| HHI bajo | Umbral sin justificación | 0,085 frente a 0,080 en Queensland; descripción, no juicio de bienestar |
| Brecha en puntos porcentuales = residuo/base | Falta factor 100 en explicación | 100 × residuo/base; cifras originales no modificadas |

Disposiciones del registro: **2 retiradas, 5 corregidas y 5 calificadas**. Son asuntos/inferencias, no 12 estadísticas independientes. El inventario previo tenía 100 filas: se preserva y se agregan 12 asuntos. Seis filas previas se marcan como regresión numérica reproducida; las otras 94 quedan expresamente **no reverificadas íntegramente** en la columna de revisión actual. El estado histórico VERIFIED no se presenta como una nueva certificación. No es lícito convertir 509 comprobaciones aritméticas en 509 afirmaciones empíricas auditadas semánticamente.

## Evidencia y verificaciones

- Suite anterior ejecutada de nuevo: **509/509** valores coincidentes.
- Script nuevo `review_raw_industry.py`, sin importar pipeline de producción: **115/115** verificaciones de LQ, HHI y componentes shift-share desde CSV originales WPP/TSP. REVIEW_RAW_INDUSTRY.csv conserva esperado/publicado.
- Descarga nueva de ABS empresas, DEWR SALM, RTA y QGSO: **4/4 SHA-256 coincidentes** con originales; FRESH_SOURCE_CHECK.json. No se reemplazaron archivos ni se añadieron datos simulados.
- Instalación npm: correcta, cero vulnerabilidades observadas.
- TypeScript, ESLint, validación de datos y build: pasaron.
- Pytest: **16/16**. Vitest: 14/14 antes de las dos regresiones nuevas; resultado final se registra al cierre.
- Playwright local: **29/29**; anclas, mapas realmente pintados, navegación inversa, español, reduced motion, teclado y anchuras 375–1920 px.
- Browser real de producción antes de corregir: hero, contenido accesible completo, observatorio y consola; sin errores en esa observación. Esto no certifica todos los estados posibles.

## Relevancia profesional

La aportación concreta es comparar estructura de empleo, evolución demográfica y fuentes administrativas recientes manteniendo universos y fechas. El principal límite es la distancia entre indicadores de contexto y decisiones de intervención: faltan costos, demanda empresarial, compras, cohortes participantes y objetivos negociados. La brecha residencial frente al crecimiento sectorial estatal merece investigación; no identifica pérdida de competitividad ni vacantes.

El catálogo conserva ocho temas como navegación, sin puntuaciones ni pesos. Innovación, inclusión, resiliencia y sostenibilidad no se consideran constructos plenamente medidos. Se mantiene la matriz industrial como diagnóstico histórico, no recomendación de inversión. Geografía social ya está junto a poblamiento (capítulo 03); no se reorganiza nuevamente sin necesidad.

## EDA, Council y literatura

Material público de EDA leído de nuevo: cursos, módulo 1.3, presentación Roundtable 2025 y premios 2026. Respalda atención a datos, contexto, herramientas y límites; **no prescribe ni avala este marco**. Toolkit de miembros no consultado. La descripción detallada del informe multiplicador sigue siendo una revisión histórica, no relectura independiente completa en esta pasada.

La página oficial vigente del Council confirma los cinco pilares y actividades de formación, empresas, vivienda e incidencia. Se separan objetivos oficiales, programas existentes e hipótesis del autor. STRATEGIC_RECOMMENDATIONS_AUDIT.md añade responsables, condiciones y evaluación. No se completó una nueva lectura exhaustiva de todos los Corporate Plans, Annual Reports y KPI del Housing Action Plan. La revisión de literatura valida registros/métodos, no transfiere efectos empíricos a Western Downs; no se afirma lectura íntegra nueva de cada artículo.

## Credibilidad por dimensión

| Dimensión | Dictamen | Evidencia/límite |
|---|---|---|
| Integridad científica | PASS WITH LIMITATIONS | fuentes trazables; inventario semántico no exhaustivo |
| Validez estadística | PASS WITH LIMITATIONS | 509 + 115 verificaciones; no inferencia causal |
| Razonamiento económico | PASS WITH LIMITATIONS | 12 problemas abordados; mecanismos siguen sin probar |
| Disciplina causal | PASS WITH LIMITATIONS | retiradas afirmaciones deterministas identificadas |
| Economía regional | PASS WITH LIMITATIONS | LQ/HHI/shift-share descriptivos, comparadores deliberados |
| Relevancia de desarrollo económico | PASS WITH LIMITATIONS | investigación de proveedores/vivienda/habilidades, no planes financiados |
| Práctica profesional | PASS WITH LIMITATIONS | EDA público y responsabilidades; sin certificación |
| Utilidad estratégica | PASS WITH LIMITATIONS | preguntas concretas; faltan costos y evidencia de intervención |
| Trazabilidad | PASS | registros y cuatro nuevas descargas coincidentes |
| Reproducibilidad | PASS WITH LIMITATIONS | cálculos reproducidos; depende de originales y entorno |
| Precisión geoespacial | PASS WITH LIMITATIONS | tests originales; no nueva inspección de todos los elementos OSM |
| Calidad editorial | PASS WITH LIMITATIONS | EN/ES y brief corregidos; revisión párrafo-a-párrafo exhaustiva no certificada |
| Originalidad analítica | PASS WITH LIMITATIONS | integración reproducible, sin nueva identificación causal |
| Coherencia narrativa | PASS WITH LIMITATIONS | geografía social reubicada; catálogo todavía extenso |
| Calidad visual | PASS WITH LIMITATIONS | browser y pruebas; no todos los estados visuales revisados manualmente |
| Accesibilidad | PASS WITH LIMITATIONS | teclado/reduced motion/tablas; falta auditoría completa con lector |
| Calidad técnica | PASS WITH LIMITATIONS | suite pasa; bundle cartográfico grande |
| Producción | NOT VERIFIED | cierre de publicación se registra abajo |

## Límites pendientes y próxima investigación

No se completó auditoría semántica de cada tooltip y párrafo, lectura completa nueva de toda la literatura ni todas las sesiones históricas; se revisó el ledger y los artefactos relevantes. No se verificó accesibilidad con lector real, Safari o dispositivos físicos. Sin entrevistas, consulta indígena, preferencias comunitarias o trabajo de campo. Primera prioridad: vacantes/habilidades, composición y volumen de bonos, cohortes empresariales y compras por fase. Sólo después diseñar una intervención y su evaluación contrafactual, incorporando desplazamiento, selección, efectos indirectos y costo de oportunidad.

No se reabre el dominio personalizado. El portafolio no requiere cambio porque los enlaces y la apariencia general se conservan. El alcance incompleto se declara en vez de presentar esta revisión como un dictamen exhaustivo definitivo.
