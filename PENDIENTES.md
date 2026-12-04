# Pendientes de Forja

Lista viva de mejoras. Lo hecho se tacha y se anota la versión.

## Tras las dos semanas de prueba
- [ ] Ajustes según el uso real: fallos, cosas molestas, pesos o menús raros.
- [ ] Tests automáticos del motor (`src/engine/`) antes de tocar la lógica.
- [ ] Botón "📤 Enviar copia" para mandar la copia de seguridad por email o compartirla.

## Funcionalidades
- [x] ~~Deportes y clases variables: catálogo de actividades, cada una con su clase, atributo y XP.~~ (v0.15)
- [x] ~~Sesiones libres de otras actividades: minutos, intensidad, XP, atributos y calorías del día.~~ (v0.15)
- [ ] Logros épicos de nivel 50+ (ahora "en construcción"): equipo dorado, segunda clase, montura, jefes legendarios, renacer.
- [x] ~~Más recetas y ejercicios.~~ (v0.15)
- [x] ~~Estilos de cocina (clásica, internacional, exótica), nivel en la cocina, «qué es» en platos exóticos y 11 recetas clásicas.~~ (v0.17)
- [x] ~~Low-carb y normal: guarnición de hidratos para ti y menos grasa añadida; valores nutricionales revisados con USDA y tablas Moreiras.~~ (v0.17)
- [ ] Más recetas internacionales y exóticas de nivel sencillo (ahora hay pocas).
- [ ] Dieta normal: con recetas keto de base los hidratos quedan en ~32 % (objetivo 40 %). Añadir recetas pensadas para dieta normal (legumbres, arroz, pasta integral).
- [x] ~~Extras fuera del menú (bebidas, picoteo, entrada libre) con aviso de hidratos.~~ (v0.18)
- [x] ~~Objetivo con % de grasa (Katch-McArdle), gasto real con tus datos y reajuste semanal suave.~~ (v0.18)
- [x] ~~Cambiar un plato entero del menú (misma ración en kcal, encajan / no encajan) y descartar platos.~~ (v0.16)
- [ ] Revisar la medida casera del arroz y la frecuencia de la ventana de subida de nivel.
- [ ] Que una actividad libre pueda derrotar a un enemigo del día (enemigo extra de bonificación).

## Más adelante (opcional)
- [ ] Escenas de historia generadas con IA (necesita un pequeño servidor intermedio para no exponer la clave).
- [ ] Repositorio privado con hosting en Netlify o Cloudflare.

## Limpieza de código (sin prisa)
- [ ] Sacar los datos de sprites e historia a archivos de datos aparte.
- [ ] Partir las pantallas largas (`Hero.tsx`, `Training.tsx`, `Food.tsx`) en componentes.
- [ ] Pasar los estilos sueltos a la hoja de estilos.
