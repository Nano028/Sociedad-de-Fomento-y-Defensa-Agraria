# Sociedad de Fomento y Defensa Agraria — Sitio web

Sitio institucional estático y demostraciones del Almacén Rural, desarrollado por Nano Web Design.

## Organización

- `index.html`: portada institucional.
- `pages/`: inicio, noticias, acerca de la Sociedad, historia, almacén y las dos demostraciones.
- `style/`: estilos institucionales SCSS y su CSS publicado. `demo-almacen.css` es independiente.
- `js/`: interacciones de cada página y catálogo/tienda de demostración.
- `Multimedia/` y `files/`: recursos originales del sitio.
- `docs/`: documentación de mantenimiento y borradores no publicados.
- `archive/`: respaldos históricos, fuera del flujo de producción.

## Convenciones de código

- HTML semántico, atributos entre comillas dobles, indentación de dos espacios.
- Clases e identificadores técnicos en `kebab-case`; se respetan las clases de Bootstrap y los anclajes públicos existentes.
- Variables y funciones de JavaScript en `camelCase`; constantes de configuración en `UPPER_SNAKE_CASE`.
- Variables SCSS descriptivas en `kebab-case`, con la paleta compartida en `style/_variables.scss`.
- Comentarios en español, breves y escritos en estilo de oración. Se usan para dividir bloques relevantes o explicar una decisión de implementación, no para repetir lo que el código ya expresa.
- Las rutas distinguen mayúsculas de minúsculas; `pages/` y `style/` coinciden con las URL del hosting. Conservar los nombres originales de los archivos multimedia.

## Estilos

La fuente de los estilos institucionales es `style/style.scss` y sus parciales. Para recompilar con Dart Sass:

```sh
sass --no-source-map style/style.scss style/style.css
```

Mantener `style/style.css` actualizado al cambiar un parcial. Las demos usan `style/demo-almacen.css` directamente y no requieren compilación.

## Comprobación y despliegue

Abrir el sitio con un servidor estático local, por ejemplo:

```sh
python -m http.server 8000
```

Revisar la navegación, el pie de página, los carruseles, el catálogo y el carrito en tamaños de celular, tablet y computadora. El carrito es una demostración; no realizar envíos reales durante las pruebas.

Para publicar, conservar la estructura de archivos y directorios del sitio. No es necesario subir `docs/` ni `archive/`.
