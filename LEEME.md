# ¡A toda letra! en Netlify

Esta carpeta es el juego completo, listo para Netlify: se juega desde cualquier móvil (Android o iPhone) o PC con un enlace, con ranking del reto diario y 1vs1 en línea.

## Publicarlo sin instalar nada (GitHub + Netlify)
Netlify solo pone en marcha la base de datos (ranking y 1vs1) si el proyecto llega por GitHub o por su programa de línea de comandos. Si arrastras la carpeta a Netlify Drop, el juego funciona pero SIN ranking ni 1vs1.

1. Descomprime `a-toda-letra.zip`.
2. En github.com pulsa **New repository**: nombre `a-toda-letra`, privado, y **Create repository**.
3. En el repositorio vacío pulsa **uploading an existing file**. Arrastra TODO el contenido de la carpeta descomprimida (no la carpeta en sí: tienen que quedar `index.html`, `netlify.toml`, `package.json`, `a/`, `netlify/`… en la raíz). Pulsa **Commit changes**.
4. En app.netlify.com: **Add new project → Import an existing project → GitHub**, autoriza y elige `a-toda-letra`.
5. No cambies nada en la configuración (Netlify lee `netlify.toml`): pulsa **Deploy**. En un minuto tendrás un enlace tipo `https://algo.netlify.app`. Puedes cambiarle el nombre en *Project configuration → Change project name*.
6. Cada vez que te pase una versión nueva, súbela otra vez al repositorio (paso 3) y Netlify la publica sola.

Opción con línea de comandos (si tienes Node.js): `npm install` y `npx netlify-cli deploy --prod` dentro de la carpeta.

## En el móvil
- **Android (Chrome):** abre el enlace → menú ⋮ → *Añadir a pantalla de inicio* / *Instalar app*.
- **iPhone (Safari):** abre el enlace → botón Compartir → *Añadir a pantalla de inicio*. Gira el móvil en horizontal.
Así se abre a pantalla completa como una app.

## Jugar con otra persona
Cada uno pone su nombre en **Ajustes → Tu nombre**. Uno entra en Jugar → Competitivo o Cooperativo → Crear partida y pulsa **Enviar invitación**: el otro abre el enlace y entra directamente. También puede escribir el código de 4 letras en *¿Tienes un código?*. Los dos tienen que abrir el juego desde la misma dirección: las partidas de la web y las de la versión de Claude van por separado.

## Qué hay dentro
- `index.html`, `palabras.txt`, `pistas.json`, `significados.json`, `a/`: el juego.
- `netlify-db.js`: hace de base de datos llamando a `/api/db`.
- `netlify/functions/db.mjs`: función de Netlify que guarda el ranking, los nombres y las partidas 1vs1 en Netlify Blobs (incluido en el plan gratuito; no hay que crear nada).
- `manifest.webmanifest`, `sw.js` e iconos: para instalarlo como app.

No hay cuentas ni contraseñas: cada móvil recibe un identificador al azar. Alguien con conocimientos técnicos podría falsear su puntuación del ranking.
