# ⚔️ Forja — Entreno, keto y progreso como un JRPG

**▶ App: https://albertogongora.github.io/forja/** (ábrela en el móvil y elige «Añadir a pantalla de inicio»)

PWA para el móvil que programa el entrenamiento de gimnasio, genera menús keto con lista de la compra y convierte cada día en un combate: cada tarea es un enemigo y el viernes llega el jefe final.

## Funciones

- **Programación inteligente:** fases progresivas (Despertar → Cimientos → Forja con descargas), doble progresión, RPE y 1RM estimado.
- **Cuidado articular:** articulaciones sensibles, botón de molestia (baja la carga un 20 %; si se repite, cambia a una variante más amable) y ejercicios vetados.
- **Nutrición:** Mifflin-St Jeor o Katch-McArdle si registras tu % de grasa; con 14 días de comidas y pesajes, el objetivo pasa a calcularse con tu gasto real. Reajuste semanal suave si te pasaste (máx. −200 kcal/día, nunca por debajo del metabolismo basal). Modos keto / low-carb / normal.
- **Extras:** bebidas, picoteo o lo que comas fuera del menú (catálogo con búsqueda, recientes y entrada libre); cuenta para el día, el informe y el cálculo del gasto.
- **Menús automáticos:** optimizador por día (kcal, proteína, carbos), cocina por lotes, raciones escaladas y lista de la compra por pasillos.
- **Lesiones:** catálogo de 19 lesiones habituales (hombro, codo, muñeca, espalda, cadera, rodilla, tobillo); cada una cambia ejercicios, cargas y consejos.
- **Modo historia «Las Cuatro Llamas»:** 4 actos y 28 capítulos (nivel 1 → 99) ramificados, con 3 finales que usan tus datos reales (kilos, dieta, racha, lesiones) y tus decisiones; 12 recuerdos que se desbloquean con cada jefe. Entre capítulos, ⛺ campamento: semanas de entrenamiento con escenas de hoguera según tu grupo.
- **Golpe final del viernes:** combate por clase (Bola de fuego, Tajo cruzado, Puño de chi…) con daño según tus estadísticas.
- **Niveles 1-99:** 15 títulos y hitos épicos a partir del 50 (en construcción).
- **Bestiario:** 63 criaturas de mitología y folclore (4 rangos por nivel) + 12 jefes, con sprites propios y colección para completar.
- **Otros deportes:** catálogo de 17 deportes (natación, pádel, escalada, boxeo, yoga…) y deportes propios con «Otro». Cada uno trae su clase de héroe (en masculino y femenino), sube los atributos que trabaja y da XP. Las sesiones libres (minutos e intensidad) estiman las calorías extra y suben el objetivo del día.
- **Cocina a tu gusto:** estilos (clásica de casa, internacional, exótica) y nivel en la cocina; los platos poco conocidos explican qué son. En low-carb y normal, mismo plato + guarnición de hidratos y menos grasa añadida, sin bajar la proteína.
- **Valores nutricionales:** USDA FoodData Central y Tablas de Composición de Alimentos (Moreiras y col.).
- **Variedad:** 70 recetas (60 keto + 10 con hidratos para dieta normal) y ejercicios alternativos que rotan cada 4 semanas en la fase Forja (también el cardio: bici, elíptica, remo, escaladora).
- **Avatares:** 36 avatares pixel art originales estilo SNES 16×24 con sombreado de 3 tonos (6 clases × 6 variantes) para tu héroe y los NPCs.
- **Modo familia:** miembros del hogar con edad, peso, altura, deporte y dieta (menores siempre normal). Mismo plato para todos + guarnición de hidratos por persona; menú y compra en 'Solo yo' o 'Familia'. Cada NPC puede tener alimentos que no come: se le pone un sustituto solo en su ración.
- **Sustituciones:** cambia cualquier ingrediente por un equivalente (gramos recalculados por proteína, peso o calorías), para un día o todo el lote.
- **Informe semanal:** rango S-D, lo que fue bien, dónde fallaste y qué mejorar (asistencia, dieta, proteína, carbos, pesajes, molestias y ajustes de peso).
- **Progreso:** peso con media móvil de 7 días, cintura y % de grasa, 1RM por ejercicio, volumen semanal y récords.
- **Capa RPG:** XP, niveles, estadísticas (FUE, VIT, DEF, ESP) calculadas con datos reales, encuentros diarios, jefe del viernes con trofeos 🥉🥈🥇, logros, clases y racha con comodín.
- **Offline y privado:** los datos viven en el móvil (IndexedDB) con almacenamiento persistente.
- **Copia automática (Android):** eliges una carpeta una vez y la app crea `forja-copia.json` y lo sobrescribe tras cada cambio (File System Access API). En iPhone: exportar/importar manual con recordatorio.

## Stack

React 19 + TypeScript + Vite · Dexie (IndexedDB) · Recharts · vite-plugin-pwa

## Desarrollo

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # genera dist/
```

## Publicar en GitHub Pages

Ya está configurado: cada `push` a `main` lanza el workflow `.github/workflows/deploy.yml`, que compila y publica en GitHub Pages en 1-2 minutos.

En el móvil, abre la URL y elige **Añadir a pantalla de inicio**. La app instalada se actualiza sola al abrirla; los datos del móvil no se tocan.

## Arquitectura (escalable)

```
src/
  types.ts              Modelo: Session → Block (fuerza | cardio | movilidad | …)
  db.ts                 IndexedDB + exportar/importar
  engine/
    exercises.ts        Catálogo con articulaciones, variantes e incrementos
    program.ts          Fases, plantillas, reparto semanal y progresión
    nutrition.ts        Gasto energético, macros y ajuste automático
    foods.ts            Tabla de alimentos (por 100 g)
    recipes.ts          Recetas keto internacionales
    mealplan.ts         Generador y optimizador de menús + lista de la compra
    encounters.ts       Enemigos diarios y jefe del viernes
    injuries.ts         Lesiones y sus efectos en el programa
    household.ts        Raciones familiares y guarniciones
    report.ts           Informe semanal
    battle.ts           Técnicas por clase y daño
    story.ts            Acto I, recuerdos y registro de capítulos
    story2.ts           Actos II-IV y finales
    story-kit.ts        Tipos y personajes de la historia
    camp.ts             Campamento entre capítulos
    game.ts             XP, niveles, estadísticas, clases, logros y racha
  screens/              Hoy · Entreno · Comida · Progreso · Héroe
```

**Para añadir una actividad nueva** (natación, capoeira, WOD…):

1. Añade su `kind` en `types.ts` y, si tiene métricas propias, su tipo de bloque.
2. Añade los ejercicios a `exercises.ts`.
3. Añade su lógica en `program.ts` (`dayType` / `planSession`).
4. Desbloquea su clase en `game.ts`.

## Roadmap

La lista completa y al día está en [PENDIENTES.md](PENDIENTES.md).

- [x] Temporizador de descanso entre series
- [ ] Fotos de progreso
- [ ] Recetas propias y alimentos personalizados
- [x] Nuevas actividades y clases: capoeira, natación, WOD y más
- [ ] Sincronización opcional en la nube

## Licencia

© 2026 Alberto Góngora González. **Todos los derechos reservados.**

Este repositorio es público para que se pueda consultar como parte de mi portfolio. No se concede ninguna licencia: queda prohibido copiar, modificar, redistribuir o usar el código, los textos (incluida la historia «Las Cuatro Llamas») y los gráficos, total o parcialmente, sin mi permiso por escrito.
