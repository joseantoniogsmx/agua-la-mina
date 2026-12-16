# Avance: administración de productos

## Cambios incluidos

- Alta de productos desde la pantalla Productos para usuarios ADMINISTRADOR.
- Edición de nombre, marca, precio, capacidad, color, imagen, orden visual y requisito de envase.
- Activación y desactivación lógica, sin borrar registros ni su historial.
- Las operaciones de alta, edición y cambio de estado están protegidas en el backend y requieren el rol ADMINISTRADOR.
- Los productos desactivados dejan de aparecer al capturar pedidos y el backend también rechaza su incorporación.
- Se conserva la consulta del catálogo para usuarios autenticados.
- No se modificó la configuración de Google Maps ni los métodos de pago.

## Cómo probar en Windows

1. Descomprime el ZIP en una carpeta de trabajo o integra su contenido sobre una copia de tu proyecto actual.
2. En una terminal, inicia el backend:
   `cd backend`
   ` .\mvnw.cmd -DskipTests compile`
   ` .\mvnw.cmd spring-boot:run`
3. En otra terminal, instala y compila el frontend:
   `cd frontend`
   `npm ci`
   `npm run build`
   `npm run dev`
4. Entra como ADMINISTRADOR y abre Productos.
5. Crea un producto de prueba, edítalo, desactívalo y comprueba que ya no aparezca al crear un pedido.
6. Vuelve a activarlo y comprueba que reaparezca en la captura de pedidos.

## Nota de verificación

Este entorno no dispone de Java 25 y no pudo descargar todas las dependencias npm, por lo que no se declara una compilación completa ni pruebas de integración exitosas. El proyecto conserva Java 25 como versión objetivo. Ejecuta los comandos anteriores en tu equipo y comparte cualquier error para corregirlo antes de integrar este avance a la rama estable.
