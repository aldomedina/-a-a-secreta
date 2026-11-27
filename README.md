# Amerme secreto

La portada recibe una respuesta por participante. Fernanda está excluida como quien responde y puede aparecer entre los destinatarios. En `/fernanda` se ve cuántas respuestas faltan. Una vez completas, Fernanda puede revelar el único nombre que queda sin regalo usando su clave.

## Configuración local

1. Usa Node.js 22 o superior y ejecuta `npm install`.
2. Copia `.env.example` a `.env.local`. Completa `DATABASE_URL` con la conexión de PostgreSQL y reemplaza los nombres de muestra en `PARTICIPANTES` por la lista completa, incluida Fernanda. Si su nombre en la lista es distinto a `Fernanda`, configura `FERNANDA_NOMBRE` con el nombre exacto.
3. Define la clave de Fernanda en la variable de entorno `FERNANDA_SECRET`.
4. Ejecuta `npm run db:setup` y luego `npm run dev`. Abre http://localhost:3000.

## Publicación

Crea una base en [Neon](https://neon.com/pricing). Usa su cadena de conexión pooled en `DATABASE_URL`, inicializa la lista desde el paso anterior y configura `DATABASE_URL` y `FERNANDA_SECRET` como variables de producción en [Vercel](https://vercel.com/). Importa el repositorio o despliega la carpeta con la CLI de Vercel. Comparte la portada con el grupo y la ruta `/fernanda` junto con la clave solo con Fernanda.

## Respuestas

Cada participante elige su nombre de una lista compartida. La identidad se basa en la confianza del grupo. Cada destinatario puede aparecer una sola vez. Si alguien ingresó una respuesta equivocada, quien administra la base puede borrar únicamente ese registro de `respuestas` para que la persona vuelva a ingresarlo. Si Fernanda resulta ser la única destinataria que queda, la página pide contactar a la organización porque el sorteo no asigna un destinatario válido para ella.
# -a-a-secreta
