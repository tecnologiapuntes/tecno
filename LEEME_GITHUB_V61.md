# TecnologíaInsti V61 · Editor de publicaciones mejorado

**Base utilizada:** el ZIP `TecnologiaInsti_V60_WEB_COMPLETA_GITHUB(1).zip` proporcionado en esta conversación. La V28 anterior NO se utilizó como base, ya que el gestor ahora reside en `admin/`. Esta actualización conserva el resto de la V60.

## Instalar en GitHub Desktop (recomendado: solo cambios)

1. Haz una copia de seguridad de tu repositorio `tecnologiapuntes/tecno` y, en GitHub Desktop, pulsa **Fetch origin** y después **Pull origin**, si aparece.
2. Descarga `TECNOLOGIA_INSTI_V61_SOLO_CAMBIOS.zip`, descomprímelo y copia **el contenido interior** a la raíz del repositorio, respetando las carpetas `admin/` y `assets/`. Autoriza **sobrescribir los archivos que coincidan**. No borres las demás carpetas ni archivos.
3. Revisa los cambios en GitHub Desktop. Deben afectar a HTML del editor y páginas públicas, `assets/post-format.js`, `admin/admin.js`, y añadir dos archivos nuevos en `admin/` y uno en `assets/`.
4. Haz **Commit** y **Push origin**. Visita `https://tecnologiapuntes.github.io/tecno/admin/` y refresca con **Ctrl+F5**.
5. En una nueva publicación, prueba un título, un color y el interlineado. Comprueba la vista previa y **guarda como borrador**. Revisa su visualización antes de publicar.

**Alternativa:** `TECNOLOGIA_INSTI_V61_WEB_COMPLETA_GITHUB.zip` contiene la V60 original más las modificaciones V61. Es más pesado; úsalo solo si quieres reinstalar la web completa. Si tienes archivos creados directamente en GitHub después de generar la copia V60, **no sustituyas esos archivos con el paquete completo**: utiliza solo cambios.

## Cómo funciona

- El editor **continúa siendo el textarea original con barra de formato** y vista previa en vivo; no se ha cambiado por un editor visual externo. Al pulsar un control, se añaden marcas de formato seguras al texto seleccionado (por ejemplo, `[color=#1259b4]...[/color]` o `[p line=2]`). La vista previa muestra el resultado con formato, sin ejecutar HTML escrito por el usuario.
- Para un párrafo, sitúa el cursor en su línea (o selecciona varias líneas) y cambia interlineado, alineación o espaciados. Para colores/tamaño, selecciona primero las palabras.
- Para insertar imágenes dentro del texto, usa una dirección HTTPS o una ruta de `assets/` existente. La galería de portada/carrusel sigue siendo la manera habitual de subir imágenes.
- Los cambios solo afectarán a las publicaciones que utilicen estos formatos. No se modifican los datos de las publicaciones anteriores.
- El guardado original mediante token personal de GitHub, la programación, las categorías y la copia de seguridad siguen intactos.

## Archivos que cambia

- `admin/index.html` (barra avanzada y carga de scripts/estilos)
- `admin/admin.js` (compatibilidad de títulos y listas con opciones de párrafo)
- `admin/rich-editor-v61.js` (nuevo)
- `admin/rich-editor-v61.css` (nuevo)
- `assets/post-format.js` (compatibilidad de formatos antiguos y nuevos)
- `assets/post-rich-v61.css` (nuevo)
- `index.html`, `publicacion.html`, `cuaderno-seneca.html`, `videotutoriales-ia.html` (carga del nuevo estilo y de la caché V61)
- `CAMBIOS_V61.txt` y `LEEME_GITHUB_V61.md` (documentación)

## Comprobaciones y límites

- Se han ejecutado pruebas de sintaxis JavaScript, formato seguro y compatibilidad exacta con las 24 publicaciones incluidas en `assets/posts.js` de V60.
- No se ha podido completar la prueba integral de la interfaz en navegador debido a una restricción de este entorno. Verifica los controles tras instalar, preferiblemente en un borrador de prueba.
- **La actualización no se ha publicado automáticamente en tu GitHub**.
