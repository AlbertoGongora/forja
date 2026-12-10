# Pendientes de Forja

Lista viva de mejoras. Lo hecho se tacha y se anota la versión.

## Tras las dos semanas de prueba
- [ ] Ajustes según el uso real: fallos, cosas molestas, pesos o menús raros.
- [x] ~~Tests automáticos del motor (`src/engine/__tests__`, 46 tests con Vitest): nutrición, menús, entreno, híbrido y juego. GitHub no publica si alguno falla.~~ (v0.35.0)
- [x] ~~Vuelta a la calma desplegable: cada estiramiento con su clave, tiempo, ficha (ⓘ) y de qué ejercicio viene; se añaden uno a uno o todos.~~ (v0.35.1)
- [ ] Revisar la proteína en dieta normal: algún día queda al 89 % del objetivo (keto y low-carb ≥ 94 %).
- [ ] Botón "📤 Enviar copia" para mandar la copia de seguridad por email o compartirla.

## Funcionalidades
- [x] ~~Deportes y clases variables: catálogo de actividades, cada una con su clase, atributo y XP.~~ (v0.15)
- [x] ~~Sesiones libres de otras actividades: minutos, intensidad, XP, atributos y calorías del día.~~ (v0.15)
- [ ] Logros épicos de nivel 50+ (ahora "en construcción"): equipo dorado, segunda clase, montura, jefes legendarios, renacer.
- [x] ~~Más recetas y ejercicios.~~ (v0.15)
- [x] ~~Estilos de cocina (clásica, internacional, exótica), nivel en la cocina, «qué es» en platos exóticos y 11 recetas clásicas.~~ (v0.17)
- [x] ~~Low-carb y normal: guarnición de hidratos para ti y menos grasa añadida; valores nutricionales revisados con USDA y tablas Moreiras.~~ (v0.17)
- [x] ~~Más recetas internacionales y exóticas de nivel sencillo.~~ (v0.19: 11 nuevas)
- [x] ~~Recetas para dieta normal (legumbres, arroz y pasta integral, avena, pan integral).~~ (v0.19: 10 nuevas; HC ~34 %, proteína y grasa en rango)
- [x] ~~Extras fuera del menú (bebidas, picoteo, entrada libre) con aviso de hidratos.~~ (v0.18)
- [x] ~~Objetivo con % de grasa (Katch-McArdle), gasto real con tus datos y reajuste semanal suave.~~ (v0.18)
- [x] ~~Cambiar un plato entero del menú (misma ración en kcal, encajan / no encajan) y descartar platos.~~ (v0.16)
- [ ] Revisar la medida casera del arroz y la frecuencia de la ventana de subida de nivel.
- [ ] Que una actividad libre pueda derrotar a un enemigo del día (enemigo extra de bonificación).
- [x] ~~Keto: afinar el optimizador de HC.~~ (v0.19: máx. 29,8 g con todos los estilos; 33 g si solo clásica y nivel sencillo)

- [x] ~~Rehacer día o lo que queda de semana sin tocar lo registrado, con lotes cocinados, compensación suave y 📌 fijar día.~~ (v0.20)
- [x] ~~Recetario en Comida: todas las recetas con búsqueda, ⭐ favoritas (salen más en el menú; estrella también en cada plato del menú), descartadas para recuperarlas y 🔥 veces cocinada.~~ (v0.21)
- [x] ~~Recetario abajo en Comida y en Ajustes; ★ sin marco; al rehacer elegir ★ favoritas / 🎲 mezcla / ✨ platos nuevos; cada favorita una vez por semana, una por día (dos a partir de 8 favoritas), snack aparte.~~ (v0.22)
- [x] ~~Repaso de márgenes y zonas táctiles en toda la app (botones ≥38 px, chips y días con más aire, gramos en dos líneas, cabeceras que no se pisan).~~ (v0.22.1)
- [x] ~~Enviar la lista de la compra por WhatsApp o compartirla (por secciones, sin lo ya marcado salvo que quieras).~~ (v0.23)
- [x] ~~Compartir menú del día, un plato o una receta (simplificada o con explicación, con calorías y macros; cantidades según Solo yo / Grupo). «Familia» pasa a llamarse «Grupo».~~ (v0.24)
- [x] ~~Desplegables y calendario propios con el estilo de la app (Ajustes, crear personaje, Hogar, Progreso, Deportes, RIR); sin flechitas en los números.~~ (v0.25)
- [x] ~~Sprites HD estilo JRPG moderno: 12 héroes (clase × sexo, 6 variantes de color), 31 monstruos base con recoloreado y jefes a 96 px, mismo tamaño en pantalla.~~ (v0.26)
- [x] ~~Quitar y añadir alimentos en cada comida: ✕ al editar (con confirmación: quitar y reajustar el resto, quitar sin reajustar, o sustituir si es la fuente principal de proteína), botón ➕ Añadir alimento y «volver a añadirlo».~~ (v0.27)
- [x] ~~Empezar el menú en cualquier día: se pregunta en el alta (por defecto hoy); la primera semana cubre solo los días que quedan y los lotes se cocinan el primer día disponible. Los ciclos siguen siendo de lunes a lunes.~~ (v0.28)
- [x] ~~El día de inicio vale para todo: entreno, jefe semanal (solo cuenta desde ese día) y XP. Aviso en el jefe cuando la semana es parcial.~~ (v0.29)
- [x] ~~Informes semanales (Progreso): no se puede retroceder antes de la semana en la que empezaste.~~ (v0.29.2)
- [x] ~~Entreno: no se puede retroceder antes de la semana en la que empezaste.~~ (v0.29.3)
- [x] ~~Semanas y días: nada antes del día de inicio (Comida y Entreno: ◀ y días; no se generan menús anteriores).~~ (v0.29.4)
- [x] ~~Entreno de la semana de inicio: el primer día de fuerza que queda usa la plantilla 1.~~ (v0.29.5)
- [x] ~~＋ Añadir ejercicio en la sesión: solo esa sesión; cuenta en el progreso y no cambia las siguientes.~~ (v0.30.0)
- [x] ~~Vuelta a la calma: 10 estiramientos nuevos; la sesión recomienda hasta 5 según los ejercicios trabajados y se añaden con un toque.~~ (v0.32.0)
- [x] ~~Ficha de ejercicio: botón 🔎 Buscar en YouTube (y ▶ Vídeo tutorial si el ejercicio tiene uno elegido).~~ (v0.32.1)
- [ ] Elegir vídeos tutoriales concretos para los ejercicios principales (campo `video`).
- [x] ~~Cambiar el día de inicio desde Ajustes (con aviso de lo que cambia; rehace el menú de esa semana si no tiene comidas registradas).~~ (v0.33.0)
- [x] ~~Arreglo: la pantalla de subida de nivel salía al abrir la app o al navegar (el nivel se calculaba con datos a medio cargar).~~ (v0.33.1)
- [x] ~~Tipo de entreno (alta y Ajustes): Gimnasio por defecto; Híbrido añade un metcon de 8-12 min (AMRAP o EMOM) al 2.º y 3.er día de fuerza, sin ejercicios que carguen articulaciones sensibles.~~ (v0.34.0)
- [ ] Probar el modo Híbrido después de las dos semanas de prueba en modo Gimnasio.
- [ ] Cross training, fase 2: bloque WOD completo (For Time, Tabata, chippers), escalado Rx/escalado/principiante y WODs de referencia para medir progreso.
- [ ] Cross training, fase 3: programa completo con progresiones de habilidades (halterofilia, gimnásticos) y catálogo amplio. Antes: tests del motor.
- [x] ~~Lotes: botón para ver solo lo que comes hoy o lo que cocinas para varios días.~~ (v0.30.1)
- [x] ~~Ampliar catálogo: 27 ejercicios nuevos de peso libre y CrossFit, todos con nombre en inglés. Solo se usan con ＋ Añadir ejercicio; las plantillas no cambian.~~ (v0.31.0)
- [x] ~~Jefes con ilustración propia: Rey Gólem, Behemot, Titán y Leviatán. Los jefes usan 64 colores y contorno suave para no perder detalles finos.~~ (v0.34.1)

## Ideas RPG (por prioridad)
- [ ] 1. Tienda con oro y premios reales: las misiones dan oro; tú pones los premios y su precio (cena fuera, carta de Magic…).
- [ ] 2. Evento de temporada «La Invasión de las Fiestas» (20 dic – 6 ene): jefe que se gana sobreviviendo (3 entrenos/semana, pesarse, registrar aunque te pases). Trofeo y avatar de temporada; un evento distinto cada año. ⏰ Si se quiere este año, hay que hacerlo antes del 20 de diciembre.
- [ ] 3. Misiones secundarias semanales: 3 retos cortos que cambian cada semana (receta nueva, sesiones sin molestias, deporte nuevo, 4 pesajes…).
- [ ] 4. Recetario como colección (alquimia): ya se cuenta 🔥 veces cocinada (v0.21); falta convertirlo en colección con XP y logros («Has aprendido 23 de 70»).
- [ ] 5. Armas legendarias por récords: cada récord forja una pieza de equipo con nombre que sale en la ficha y en el combate.
- [ ] 6. Árbol de clases estilo FF5: combinar clases con datos reales desbloquea clases avanzadas (Guerrero 5 + Monje 5 → Paladín). Encaja con «Segunda clase» del nivel 60.
- [ ] 7. El fantasma de tu yo pasado: cada mes compites contra tus números de hace 30 días.
- [ ] 8. Posada: descanso, descargas y sueño (si se apunta) restauran HP y dan bonus al día siguiente.
- [ ] 9. El grupo también juega: los miembros del hogar ganan XP como NPCs cuando coméis el mismo menú.

## Más adelante (opcional)
- [ ] Escenas de historia generadas con IA (necesita un pequeño servidor intermedio para no exponer la clave).
- [ ] Repositorio privado con hosting en Netlify o Cloudflare.

## Limpieza de código (sin prisa)
- [ ] Sacar los datos de sprites e historia a archivos de datos aparte.
- [ ] Partir las pantallas largas (`Hero.tsx`, `Training.tsx`, `Food.tsx`) en componentes.
- [ ] Pasar los estilos sueltos a la hoja de estilos.
