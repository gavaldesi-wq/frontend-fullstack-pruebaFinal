# Frontend PC-SHOP

React + Vite + Bootstrap a partir de Prueba2Fullstack. Mantiene diseño/recursos del proyecto académico e integra login, registro, catálogo, administración, checkout, boletas e interfaces de armado de PC.

Requiere Node 22.12+. Instala dependencias frescas en **tu sistema** con `npm install`, luego `npm run dev` (`http://localhost:5173`). El proxy de Vite envía `/api` e `/img` al Gateway (`http://localhost:8080`). Para generar una compilación web `npm run build`.

También se puede ejecutar como parte de `backend/docker-compose.fullstack.yml`, que usa una imagen Nginx y aloja la tienda en 5173.

La sesión guarda JWT/refresh en el navegador para la demo (endurecer almacenamiento y CSP antes de producción). El carrito es local; catálogo, stock, usuarios y boletas vienen del backend. El pago es simulado, sin procesador de tarjetas. 

## Integración visual

Se incorporaron Home, catálogo, tarjetas, carrito, formularios de autenticación, ruleta y microanimaciones del segundo frontend. El armador combina sus tarjetas y progreso con la validación de compatibilidad y vista 2D originales. El cliente HTTP, administración y configuración Docker originales se conservan. La ruleta es demostrativa y no cambia el precio de la compra.

Pruebas: `npm test -- --run`. Se agregó una prueba Vitest para el carrito integrado. Se verificó sintaxis e imports locales y se ejecutaron comprobaciones aisladas con Node; compilación y suite Vitest completas pendientes por falta de instalación de dependencias en el entorno de revisión.

## GSAP y Tiptap

- GSAP anima el giro de la ruleta durante 3,4 segundos; el premio aparece al terminar. También controla la transición entre rutas (respeta movimiento reducido para transiciones automáticas). La ruleta sigue siendo una simulación sin descuentos monetarios.
- En Administración de productos, el editor Tiptap permite negrita, cursiva, encabezados, listas y deshacer/rehacer. Se guarda HTML saneado en `descripcionLarga` (máximo 1500 caracteres incluyendo etiquetas, según la entidad Java); el detalle público lo muestra usando DOMPurify. La descripción corta sigue siendo texto plano.
- Instalación: `npm install` (regenera el lockfile anterior con las nuevas dependencias). Después, `npm run build`, `npm test -- --run` y `npm run dev`. El Dockerfile usa npm install para poder resolver las nuevas dependencias. Una vez regenerado el lockfile, se puede restaurar npm ci en Docker.
- Verificación pendiente en equipo con Internet: instalación, compilación, suite Vitest, giro visual y persistencia de descripción contra MySQL. No fue posible acceder al registro npm durante esta modificación.
