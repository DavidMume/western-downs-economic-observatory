# Informe de auditoría final — Western Downs Economic Observatory

Fecha: 2 de diciembre de 2026. Base: `14c1d59` (último commit del agente anterior). Commits de esta auditoría: `d922f93`, `75f9394` y el commit de documentación que acompaña este informe. Producción: despliegue Cloudflare Pages `43c5e865`, https://western-downs-economic-observatory.pages.dev.

## Dictamen

**Apto con limitaciones como observatorio descriptivo y reproducible.** No es una evaluación de impacto, no estima efectos causales y no prioriza inversiones. Las cifras publicadas se reproducen desde los archivos originales. Las afirmaciones interpretativas están marcadas como hipótesis o como propuestas del autor. Las limitaciones declaradas abajo son reales y deben mencionarse si se presenta ante un panel.

Este informe completa el dictamen preliminar del agente anterior (`docs/FINAL_SCIENTIFIC_AUDIT.md`). No lo sustituye: allí están los 12 asuntos económicos corregidos y las 115 verificaciones de LQ, HHI y shift-share.

## 1. Reverificación semántica de las 100 afirmaciones históricas

**Método.** `scripts/claim_semantic_review.py` no importa el pipeline ni lee `public/data` (salvo la lista de códigos de Mesh Block seleccionados). Para cada afirmación hace dos cosas:
- re-deriva el valor desde `data/raw`: DataPacks ABS (G01, G02, G04, G43, G54, W09, T01, T34), cubos ERP 3218.0, SEIFA LGA y SA2, Mesh Block Counts, CABEE 8165.0, DEWR SALM, RTA y QGSO, además del texto de los tres PDF del Council;
- comprueba que el texto publicado (traducciones EN/ES, componentes, brief, README) sigue diciendo lo que la fuente respalda: universo, periodo y geografía.

El resultado está en `docs/CLAIM_SEMANTIC_REVIEW.csv` y la columna `review_2026_12_02` de `docs/CLAIM_AUDIT.csv` lo refleja.

**Resultado: 100/100 con comprobaciones automáticas superadas tras dos correcciones.**

| Veredicto | n |
|---|---|
| Confirmado contra fuente primaria | 65 |
| Corrección histórica confirmada (C044–C054) | 11 |
| Método confirmado (puntos, LQ, redondeo) | 5 |
| Confirmado con calificación (SALM, RTA, empresas/1.000 hab., LQ residente, J+K+M) | 5 |
| Fuente secundaria EDA, releída en vivo | 5 |
| Confirmado tal como lo cita el Council (PIB regional, Deloitte, tiempo de viaje) | 3 |
| Interpretación respaldada | 2 |
| Retirada confirmada (C008, C093) | 2 |
| Hipótesis etiquetada (C027) | 1 |
| Corregida en esta auditoría (C061) | 1 |

**Defectos encontrados y corregidos.**

| ID | Antes | Problema | Después |
|---|---|---|---|
| C061 | "Overall concentration is nonetheless low: no single division dominates" | No hay umbral que respalde "baja". El HHI de 0,085 es algo **mayor** que el de Queensland (0,080). | Se informan la mayor participación (agricultura, 17,5 %) y ambos índices, "close to Queensland's", en EN y ES. |
| — | "investment pipeline", "pipeline is large" en web, framework y brief/PDF | "Pipeline" incluía tres proyectos terminados. Contradecía el criterio de distinguir proyectos propuestos, aprobados, en ejecución y terminados. | "Recorded projects by stage" / "Proyectos registrados por fase". El texto enumera las fases: 1 completado, 2 recientemente completados, 2 en marcha, 1 aprobado. |
| — | "Energy transition is already reshaping the region's investment pipeline" | Inferencia causal a partir de seis registros seleccionados. | "Four of the six selected project records are battery storage", un hecho contado. |
| — | METHODOLOGY: "No … business density, official projection, SEIFA or contemporary rental indicator is claimed" | Desactualizado: esos indicadores se publican desde las fases 3 y 5. | Corregido en EN y ES. |
| — | METHODOLOGY ES: participación con denominador "toda la población de 15+" | Contradecía la definición corregida en C045 y C046. | Se alinea con la versión en inglés: tasa G43 publicada, y el denominador excluye la condición laboral no declarada. |

Tres errores de mi propio script se detectaron y corrigieron antes de aceptar resultados. Quedan como prueba de que el script falla cuando debe:
- códigos SA2 equivocados (había tomado los de Roma);
- redondeo bancario de Python frente al `Math.round` de JavaScript;
- columnas T34 con infijo `_Cen`.

**Límites de esta reverificación.**
- C045–C054 se refieren a versiones antiguas. Se comprueba que la corrección está publicada, no la versión antigua.
- C096–C099 provienen de páginas web vivas de EDA, no de archivos archivados. Se releyeron a mano el 2 de diciembre de 2026 y las frases encontradas quedan en el script.
- No se hizo una revisión de cada tooltip ni de cada párrafo fuera del inventario.

## 2. Bibliografía

| Referencia | Verificación | Uso en el proyecto | ¿Respalda lo que se afirma? |
|---|---|---|---|
| Isserman (1977), JAIP 43(1) 33–41 | Crossref: título, autor, revista, volumen y páginas coinciden | Método LQ | Sí. Se cita para el método y sus supuestos, no para productividad. |
| Dunn (1960), Papers in Regional Science 6(1) 97–112 | Crossref coincide | Origen del shift-share | Sí. La descomposición no se presenta como atribución. |
| Frenken, Van Oort y Verburg (2007), Regional Studies 41(5) 685–697 | Crossref coincide | Antes sin vínculo con ninguna afirmación | Ahora respalda, como hipótesis, el argumento de cartera de la dimensión de resiliencia. Se aclara que es una asociación en regiones neerlandesas, no una estimación local. |
| Moran (1950), Biometrika | PubMed coincide | Contexto: Moran's I no se estima | Sí, como explicación de por qué no se estima. |
| OECD (2017), *Making Policy Evaluation Work: The Case of Regional Development Policy* | Crossref: título y subtítulo. El número de la serie no se pudo confirmar y se eliminó. | Distinción entre seguimiento y evaluación contrafactual | Sí. Se añadió a METHODOLOGY porque faltaba en la lista. |

**Fuentes de datos y documentos.** Se verificó el estado HTTP de 55 URL citadas:
- 52 responden 200/206;
- los DOI de Taylor & Francis y OECD devuelven 403 a clientes automáticos, pero Crossref confirma su registro;
- los tres PDF del Council devuelven 403 a curl, y en un navegador real el sitio entrega el archivo; las copias locales están verificadas por SHA-256 en `data/metadata/sources.json`.

No se completó una lectura íntegra nueva de cada artículo académico. Ninguna cifra empírica de la literatura se transfiere a Western Downs.

## 3. Accesibilidad

| Comprobación | Resultado |
|---|---|
| axe-core 4.10, reglas WCAG 2.1 A/AA, página completa en 9 posiciones de la historia, EN y ES, más el brief imprimible | **0 violaciones** tras las correcciones. La prueba queda en `e2e/a11y.spec.ts` y pasa también en producción. |
| Recorrido completo con Tab | El enlace de salto es el primer foco y funciona. Hay 54 paradas distintas, todas visibles y con anillo de foco, sin trampas, y se llega al pie de página. |
| Estructura semántica | 1 `h1`, 52 encabezados sin saltos de nivel, landmarks presentes y `lang` correcto en EN y ES. Ninguna imagen sin `alt` ni canvas sin etiqueta; todas las tablas tienen `th`; 3 regiones `aria-live`. |
| Árbol de accesibilidad (lo que recibe un lector de pantalla) | Se lee en orden narrativo. Cada paso tiene texto y los gráficos tienen tablas "Data behind this step". |
| Lighthouse móvil en producción | Accesibilidad 100 (rendimiento 97, buenas prácticas 100, SEO 100; LCP 2,3 s simulado) |

**Corregido:**
- El anillo de foco dorado tenía un contraste de 1,99:1 sobre fondos claros (WCAG 1.4.11 exige 3:1). Ahora es dorado oscuro sobre superficies claras (5,6–6,6:1) y dorado sobre oscuras (5,1–6,6:1).
- En la leyenda del mapa social, las etiquetas iban sobre tonos intermedios y ninguna combinación de texto alcanzaba 4,5:1 (máximo 3,6). Ahora van bajo la barra de color.
- Los enlaces de atribución del mapa quedaban dentro de `role=img` (interactivos anidados, ocultos a lectores de pantalla). El rol de imagen pasa al canvas y el canvas sale del orden de tabulación.

**Excluido con justificación:** el indicador "Scroll to begin" se excluye de axe porque la herramienta no ve la capa oscura hermana (`.stage-tint`). Su contraste real, calculado en el peor caso, es de 6,4:1.

**No verificado:** no se probó con un lector de pantalla real (VoiceOver o NVDA), ni en Safari, ni en dispositivos físicos. Activar VoiceOver en el equipo del usuario mientras trabaja en remoto habría sido intrusivo. Cómo hacerlo después: macOS → Cmd+F5 en Safari; recorrer con VO+→ la historia completa y el observatorio, comprobando que cada paso anuncia su texto y que los controles del observatorio anuncian nombre y estado. Repetir con NVDA y Firefox en Windows.

## 4. Despliegue

- Despliegue `43c5e865` creado desde `75f9394`. Las cadenas corregidas están en el bundle de producción.
- `/brief` contiene "Recorded projects by stage".
- El PDF publicado tiene el mismo SHA-256 que el del repositorio (`41bfac1173370c0d…`).
- Playwright contra producción: **33/33**, incluidas las pruebas de accesibilidad y teclado.

## 5. Coherencia entre web, PDF, datos y conclusiones

- La web y el brief/PDF se generan desde el mismo `public/data/observatory.json`, que coincide con los originales (509/509 recálculos, 115/115 verificaciones industriales, 100/100 afirmaciones).
- El PDF (6 páginas) se regeneró y se revisó su texto:
  - no hay "pipeline" ni "committed";
  - "concentration … low" no aparece;
  - no hay verbos causales salvo para negarlos ("does not identify a cause");
  - las proyecciones figuran como escenarios;
  - la relación alquiler/ingreso se presenta como no válida para medir estrés habitacional.
- Las cifras clave aparecen idénticas en ambos soportes: 33.843 (en el PDF, 33,843), 35.452, 5.215, 3,9 %, A$470, 36.909, 0,085, −1.932 y 6,51.
- LQ: la web usa el LQ residente (7,24) en la matriz y el LQ del lugar de trabajo (6,51) en especialización. Ambos están etiquetados y el brief usa el de lugar de trabajo. Se mantiene a propósito: son universos distintos.

## 6. Marco de desarrollo regional y EDA

Se cotejaron las 14 atribuciones a EDA del marco con material público:
- página de formación;
- cursos virtuales 2026;
- catálogo de módulos 2027 (descargado de nuevo; SHA-256 `3f1d4529ced2577d…`, idéntico al registrado);
- presentación a la Economic Reform Roundtable (6 temas literales);
- premios 2026 ("Technology and AI");
- informe de liderazgo (vivienda);
- temas de webinars 2027.

**Todas están documentadas.** La numeración 1.1–1.4 y 2.1–2.12 coincide página a página con el catálogo. El marco declara que no está avalado, acreditado ni prescrito por EDA, y el Toolkit de miembros no se consultó. No se atribuye a EDA ningún principio que no aparezca en ese material.

## 7. Narrativa visual

- La sección de geografía social es el capítulo 03, sobre el mismo mapa y con la misma cámara que el poblamiento. Se comprobó en navegador, con captura, que el encabezado muestra "03 · Social geography" y que las etiquetas del mapa siguen el estilo común.
- Hilo conductor:
  - mapa (capítulos 01–03);
  - los puntos dejan el mapa y forman la pirámide de edades;
  - una sola línea de población hasta 2046;
  - puntos de empleo, LQ y shift-share;
  - cada barra residual se transforma en su burbuja de la matriz;
  - proyectos por fase, oportunidades y marco (con enlaces de vuelta a los capítulos).
- La auditoría cambió el título del capítulo 09 a "Recorded projects by stage", que ahora coincide con su gráfico de cuatro estados.
- No se reorganizó de nuevo: no hay una sección aislada que lo justifique (ver `docs/NARRATIVE_CONTINUITY.md`).

## Verificaciones ejecutadas (2 de diciembre de 2026)

| Suite | Resultado |
|---|---|
| pytest | 16/16 |
| Vitest | 16/16 |
| TypeScript y ESLint (`npm run lint`) | Pasan, 0 avisos |
| `validate_data.py` | PASS |
| `audit_recalculate.py` | 509/509 |
| `review_raw_industry.py` | 115/115 |
| `claim_semantic_review.py` | 100/100 |
| Playwright local / producción | 33/33 / 33/33 |
| Lighthouse móvil en producción | 97 / 100 / 100 / 100 |
| npm audit | 0 vulnerabilidades |

## Limitaciones y verificaciones pendientes

1. **Lector de pantalla real, Safari y dispositivos físicos:** no probados. El procedimiento está en la sección 3.
2. **Lectura íntegra de cada artículo citado:** se verificaron los registros y su uso, no se releyeron los textos completos.
3. **Documentos del Council:** solo se usaron la Estrategia, el Plan de Fuerza Laboral y el informe de proyectos 2026. No se revisaron los Corporate Plans, los Annual Reports ni los KPI del Housing Action Plan.
4. **Revisión recíproca:** este trabajo no ha sido revisado por un segundo agente. Codex debe revisar `d922f93..HEAD`.
5. **Alcance analítico (no es un defecto, sino un límite):**
   - no hay inferencia causal, intervalos de incertidumbre, PIB regional consistente con ABS, vacantes ni flujos de empresas;
   - el shift-share usa dos años censales que no recogen el pico de construcción del gas de 2013–2015;
   - SALM y el Censo no son comparables;
   - los alquileres RTA corresponden solo a nuevos bonos;
   - la proporción de empresas por 1.000 habitantes refleja muchas ABN agrícolas sin empleados.
6. **Fuentes web de EDA:** son páginas vivas y pueden cambiar. Las frases verificadas quedan registradas en el script.
