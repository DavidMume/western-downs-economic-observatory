# Auditoría forense — checkpoint de evidencia, 4 de diciembre de 2026

**Estado: PARCIAL. No se concede aprobación científica integral. PROVISIONAL — SECOND AGENT REVIEW REQUIRED.**

Se revisó el candidato posterior a `9e2951a`, con correcciones sustantivas en `5c97b3c`. La denominación de este archivo es la solicitada; no implica que se haya completado el alcance exhaustivo. Persisten afirmaciones sin contrastar. El aviso público y el portafolio identifican la verificación como parcial.

## Inventario y cobertura real

| Recuento | Resultado y significado |
|---|---|
| Entradas inventariadas | 45,782; ocurrencias, no hechos empíricos únicos |
| Ocurrencias numéricas identificadas | 45,657; las otras 125 entradas son afirmaciones históricas |
| Coordenadas incluidas | 24,270 componentes numéricos |
| Entradas con evidencia vinculada revisada | 2,190 |
| VERIFIED_PRIMARY_SOURCE | 1,663; lecturas de fuente y texto oficial de metas, con repeticiones |
| VERIFIED_INDEPENDENT_CALCULATION | 465; entradas calculadas; no todas son indicadores distintos |
| VERIFIED_WITH_LIMITATIONS | 62; transcripciones históricas o valores de proyecto sin reproducir el modelo subyacente |
| UNVERIFIED | 43,592; sin aprobación heredada de auditorías anteriores |
| Fracción del inventario con evidencia enlazada | 4.7835% |
| Cobertura científica global | No establecida; no hay denominador completo de afirmaciones empíricas únicas revisadas semánticamente |

El CSV incluye todas las hojas numéricas de los JSON/GeoJSON públicos, celdas numéricas de CSV públicos, tokens numéricos del código fuente de presentación (incluido framework e idiomas), Markdown, HTML del brief, texto del PDF y la entrada Western Downs del portafolio. Incluye constantes técnicas, años, exportaciones repetidas y coordenadas. Su volumen no representa una cantidad de hallazgos. No cubre por sí solo cada frase empírica sin números ni cada estado de píxeles de las animaciones.

Los 125 registros históricos de CLAIM_AUDIT.csv permanecen en el inventario, sin heredar el antiguo visto bueno; los 100 checks semánticos históricos no certifican los 125 registros actuales. Las celdas de contexto pendientes se dejan vacías en vez de inventar unidad, fecha o población. Este reporte y los archivos de auditoría generados se excluyen de su propio inventario para evitar recursión. El porcentaje enlazado describe este inventario técnico, **no el porcentaje de auditoría científica completa**.

## Correcciones materiales

| Hallazgo / gravedad | Original → corregido | Evidencia | Impacto |
|---|---|---|---|
| Empresas / MEDIUM | Sumas por industria usadas como tamaños oficiales → márgenes oficiales ABS | 8165DC10, Tables 1–3, filas marginales LGA/Queensland | 73 valores: 58 conteos y 15 porcentajes; detalle completo en FORENSIC_NUMERIC_CORRECTIONS.csv |
| Ejemplo empresas | WD 2025 sin empleados 3.618 → 3.619; proporción 69,3768% → 69,3960%; WD 2023 empresas 200+ empleados 0 → 3 | Table 1 / Table 3, fila 5973 | Conteos publicados y proporción complementaria de empresas empleadoras |
| Alquiler / HIGH | Aplicación de 240/470 a una casa familiar anunciada → medidas separadas y selector por segmento | ABS G02; RTA, celdas exactas | No se cambian medianas correctas; se evita una comparación incompatible |
| LQ / HIGH | Diferencia atribuida concluyentemente a modelo/proveedor → causa no establecida | Estrategia pp.3,7; WPP W09 | Series separadas; fuente del LQ histórico no identificada |
| Fuente de empleo histórico / MEDIUM | Empleos del snapshot atribuidos individualmente a NIEIR → snapshot cita ABS/NIEIR conjuntamente | Estrategia p.3 | No se inventa una atribución por indicador |
| Línea base / MEDIUM | ERP/empresas atribuidos a revisiones; cinco personas atribuidas a perturbación → causas no demostradas | Versiones originales no reproducidas | Se conservan discrepancias sin explicación concluyente |
| Turismo / HIGH | Ausencia absoluta de asistencia de eventos publicada → existe línea base Council Big Skies 1.366 | Estrategia turística p.7 | Se distingue declaración histórica de conteo actual independiente |
| Fuente turística / MEDIUM | Composición tratada como consistente → conflicto p.3/p.7, cita TRA 2001 y metas que suman 97% | Inspección visual pp.3,7 | No se inventa una composición corregida |
| GIS / HIGH | Test de caja geográfica interpretado como estar dentro del LGA → Bunya fuera del polígono mostrado | Prueba de cobertura espacial | Marcador aproximado de destino que cruza límites; no sede dentro del LGA |
| Simulador / MEDIUM | Sensibilidad incondicional y factores ambiguos → otros factores constantes/no nulos; atribución y desplazamiento combinados una vez | Fórmula multiplicativa y prueba de escenario | Retención de primera ronda; no impacto, beneficio ni ROI |
| Evaluación / MEDIUM | Un modelo insumo-producto requerido para todos los resultados → requisitos distintos para beneficio/ROI y GRP | Revisión dimensional y conceptual | Costos/contrafactual/perspectiva para beneficio/ROI; producción regional para GRP |
| Portafolio / MEDIUM | 509 checks descritos como todos ABS y WCAG AA sin alcance → fuentes originales, alcance acotado y pruebas automáticas de accesibilidad | Suite incluye DEWR/RTA/QGSO; axe no evalúa todos los criterios | Afirmaciones de validación limitadas a evidencia observada |
| PDF / LOW | “###” visible y columna “latest comparable” con proxies → encabezado real y “observation / proxy (see status)” | Inspección de páginas 5–6 | Lectura y significado de la tabla corregidos |

Son doce grupos de hallazgos (la fila de ejemplo no es un grupo adicional), no doce errores numéricos independientes. Se corrigieron 73 campos numéricos. Se sustituyeron explicaciones y afirmaciones absolutas, sin eliminar registros de evidencia históricos. No se identificó una cifra fabricada con prueba concluyente; esto no certifica ausencia de fabricación en el material pendiente. No hay un recuento global defendible de afirmaciones eliminadas o datos desactualizados: el inventario semántico aún no está cerrado. Las conclusiones corregidas están trazadas en ECONOMIC_INFERENCE_AUDIT.csv.

## Vivienda — resultado prioritario

| Septiembre 2026 | Todas las viviendas | Casa 3 habitaciones | Casa 4 habitaciones |
|---|---:|---:|---:|
| Dalby | A$495 (92 bonos) | A$520 (26) | A$585 (28) |
| Chinchilla | A$500 (86) | A$500 (17) | A$580 (28) |
| Miles | A$430 (25) | No disponible (6) | No disponible (4) |
| Wandoan | A$350 (18) | No disponible (5) | No disponible (2) |
| Western Downs LGA | A$470 (244) | A$480 (60) | A$560 (65) |

Tara y Jandowae carecen de fila/celda publicada coincidente. Se revisaron nueve categorías en siete geografías: 63 combinaciones, 17 medianas numéricas y 41 conteos de bonos numéricos. Los bonos no son anuncios ni propiedades vacantes. A$240 es mediana censal de 2021. La nueva interfaz EN/ES y el PDF distinguen esos universos.

Anuncios actuales: **cero registros frescos verificables obtenidos**; no se afirma cero viviendas disponibles. El acceso directo a páginas de realestate.com.au y Domain devolvió contenido en blanco; los extractos de buscadores no se trataron como observaciones actuales. No existe mediana actual de ofertas en esta auditoría. El relativo papel de antigüedad, geografía, composición y selección no está identificado. Véase HOUSING_DATA_RECONCILIATION.md.

## Demografía, empleo y métodos

33.843 habitantes censales de 2021 reproducidos desde G01/T01; 33.818 personas de Mesh Blocks reproducidas desde el libro original, con 688 bloques y 1.960 puntos que conservan sus pesos y contención. La diferencia de −25 no tiene causa establecida. ERP junio de 2025: 35.452 preliminares, aumento de 215, cambio natural +185, migración interna −62 e internacional +92. Los 170 valores ERP publicados coinciden con celdas originales.

Se ejecutaron nuevamente 509 comprobaciones del auditor existente y 115 del cálculo independiente de industrias, además de 1.415 celdas/cálculos de desarrollo. Son conjuntos parcialmente superpuestos, no se suman como hechos únicos. Los LQ usan 19 divisiones y Queensland; HHI expresa concentración, no éxito/resiliencia; el residual shift-share no identifica causalidad. La matriz de oportunidades es un instrumento descriptivo.

Se mantienen separados al menos seis contrastes críticos: Censo/ERP, Mesh Blocks/total LGA, alquiler histórico/oferta actual, LQ histórico/Censo, salud NIEIR/Censo y juventud SA4/Western Downs LGA. SALM también es una aproximación distinta del Censo; baja desocupación no demuestra escasez de habilidades. La diferencia histórica 20.980−16.175=4.805 no es vacancia ni la estimación Deloitte de 4.610.

## Metas oficiales 2028

Se inspeccionó visualmente **la página 7** original (tabla repetida en p.6): juventud 11,4% frente a 9,3%, participación 59,6% frente a 61,6%, calificaciones 42,2%→50%, salud 1.358→1.600, vacancia <0,1%→>2%, aprobaciones 21,5m→>40m anuales, ADII 66→promedio Queensland, bienestar 76,9%→mantenerse sobre Queensland, fuerza laboral 15.846/ERP 34.360/GRP A$4.305 millones con crecimiento anual 2%, manufactura LQ 1,13→1,2 y 50 compromisos. La meta empresarial dice nuevos negocios e innovación +2% anual: el stock empresarial es un proxy. Agua, carreteras, apoyo empresarial y emisiones/cero neto 2050 se conservan cualitativos.

No se confirmó un documento que reemplace las metas originales; la comprobación de cambios de política no es exhaustiva. Los reportes institucionales de “metas cumplidas” no equivalen a verificación independiente. Los registros conservan estatus por meta y no calculan éxito agregado. No se reproduce la línea base original de cada proveedor cerrado.

## Turismo, simulador e inversión

La fuente turística original se inspeccionó en pp.3 y 7. Los 750.000 visitantes, 1.350.000 noches, 1,8 noches, A$86,7m y 1.137 empleos son declaraciones históricas del Council con fuentes/periodos subyacentes incompletos; no estimaciones actuales reproducidas. Las metas adicionales de eventos nuevos, experiencias, productos TEQ y centros VIC constan en p.7; no se simula cumplimiento. La ruptura TRA en 2025 impide unir las colecciones. No se inventan impactos de festivales.

Escenario por defecto: 10.000 asistentes únicos × 50% no locales × 2 días × A$150 = A$1,5m bruto; ×50% adicionalidad = A$750.000; ×60% retención = A$450.000. Son supuestos hipotéticos, sin multiplicador. El factor de adicionalidad incorpora atribución/desplazamiento una vez; retención aproxima fuga de primera ronda. No estima bienestar neto, impacto en GRP ni ROI.

Los seis proyectos publicados se contrastaron visualmente con filas originales de pp.4 y 9 del reporte 2026, incluidos proponente, localidad, valor y estado. FORENSIC_PROJECT_REGISTER.csv separa lo reportado de gasto aprobado/ejecutado, empleos y confirmación actual, que siguen sin verificar. No se hizo una actualización con cada proponente ni una deduplicación completa de toda la cartera. La [página oficial de desarrollos](https://www.wdrc.qld.gov.au/Business-Development/Economic-Development/Major-Developments-in-the-Western-Downs) declara más de A$37 mil millones en cartera; su suma completa no se reconstruyó y no se presenta como inversión comprometida.

## Fuentes pendientes y alcance residual

Al menos seis conjuntos subyacentes no fueron obtenidos/reproducidos: modelos NIEIR; informe/metodología Deloitte de brecha de habilidades; extractos TRA de la línea base; REIQ específico LGA/vintage; ADII comparable con línea base; Regional Wellbeing Survey del indicador. Se conserva la evidencia secundaria del Council. La [agenda del Council de agosto 2025](https://www.wdrc.qld.gov.au/files/assets/public/v/1/council/about-wdrc/council-meetings/2025/august/ordinary-meeting-of-council-full-agenda-21-august-2025.pdf) también cita Deloitte, pero no sustituye su informe original.

Seis libros descargados nuevamente coinciden en SHA-256. El [ABS mantiene el release ERP 2024–25](https://www.abs.gov.au/statistics/people/population/regional-population/latest-release); [DEWR publica SALM junio 2026](https://www.dewr.gov.au/employment-research/small-area-labour-markets) y anuncia septiembre para diciembre/enero. No se comprobó exhaustivamente la novedad, licencia y fecha editorial de cada fuente: FORENSIC_SOURCE_STATUS.csv expone campos desconocidos. No se inventó acceso a material de miembros EDA o RAI.

Falta cerrar la revisión semántica de toda frase sin números, correspondencia de cada tooltip/estado animado con su fuente, procedencia original de cada coordenada, reconstrucción de límites desde todos los archivos ASGS originales, toda equivalencia editorial EN/ES y novedades por proponente. Las pruebas de números/llaves de traducción no certifican significado. La ausencia de control causal impide atribuir resultados regionales a programas.

## Verificación técnica, visual y PDF

- Instalaciones limpias `npm ci` y `npm install`: ejecutadas nuevamente; auditoría de dependencias sin vulnerabilidades observadas en esa instalación.
- Candidato con correcciones: TypeScript, ESLint, 20 Vitest, 24 Pytest y contratos de datos aprobados.
- Cálculo directo: 509/509; revisión independiente de industrias 115/115; ERP 170/170; desarrollo 1.415/1.415.
- GIS: 688 recuentos originales y 1.960 puntos contrastados; nueve marcadores revisados por cobertura, Bunya fuera del polígono mostrado.
- Navegador: 35 checks generales/accesibilidad/teclado y dos pruebas exhaustivas de filtros aprobados (800 combinaciones por idioma, 1.600 en total).
- Chrome: 37 escenas y transiciones capturadas; contactos de todas las escenas inspeccionados, con lectura ampliada de LQ, shift-share, mapas, tracker y turismo. Sin desbordamiento horizontal ni errores registrados en la captura de escritorio. No certifica cada píxel ni cada tooltip.
- PDF: diez páginas renderizadas e inspeccionadas, incluida corrección de encabezado y columna; tablas con encabezados repetidos, sin filas cortadas observadas. Revisión visual no equivale a reproducción de cada afirmación.
- Portafolio: lint y build aprobados; modificación limitada a la entrada Western Downs, commit `6a22cea`, enviado a GitHub.

## Publicación y siguiente paso

Publicado y verificado: código `a7b0648`, despliegue [16266583](https://16266583.western-downs-economic-observatory.pages.dev), [URL pública](https://western-downs-economic-observatory.pages.dev/). Las 37 pruebas Playwright pasaron en producción; datos, HTML y PDF coinciden en SHA-256 con los archivos locales. Véase FORENSIC_DEPLOYMENT_RECEIPT.json. Este cierre añade documentación sin cambiar el código desplegado. Se entrega como checkpoint de alcance parcial, no como aprobación final. El siguiente trabajo científico es vincular los UNVERIFIED a evidencia concreta, con prioridad a proveedores subyacentes, afirmaciones sin números y novedades de proyectos. La revisión recíproca de estas correcciones permanece pendiente.
