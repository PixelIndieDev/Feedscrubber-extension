# Política de privacidad de Feedscrubber

Esta es una traducción de la política de privacidad en inglés ([PRIVACY.md](../PRIVACY.md)). Si hay diferencias entre ambas, se aplica la versión en inglés.

En vigor desde el 2026-12-18.

Feedscrubber oculta videos y canciones de canales de IA en YouTube y YouTube Music mediante una lista de bloqueo pública alojada en el repositorio de GitHub. La extensión solo usa esa lista de bloqueo para su propio funcionamiento. No envía búsquedas, videos, canciones, suscripciones, etc. al desarrollador ni a terceros. La única excepción es el envío opcional de tus canales añadidos manualmente (desactivado de forma predeterminada, consulta más abajo). La información permanece en tu dispositivo y se elimina de la memoria cuando ya no es necesaria.

## Qué lee la extensión

Solo lee datos en www.youtube.com, m.youtube.com y music.youtube.com. En esos sitios, lee los datos que YouTube envía para la página (ID de videos, ID de canales, nombres de canales y las opciones de comentarios de cada elemento) para decidir qué elementos ocultar. También lee las suscripciones de tu cuenta de YouTube, para que no se bloqueen los canales a los que estás suscrito.

Cuando la detección automática de IA está activada (de forma predeterminada), también lee el título de cada video, Short y canción y, para el video que abres, la etiqueta de IA propia de YouTube. En tu dispositivo comprueba si tienen la etiqueta de IA de YouTube o señales claras, como «generado por IA» o «#aiart» en el título, o «IA» en el nombre del canal junto con «#ai» o el nombre de una herramienta de IA. Nada de esto se envía. Un canal encontrado se oculta al instante y, si «Bloquear con Feedscrubber los canales que encuentre» está activado (de forma predeterminada), se guarda como un canal añadido manualmente. Puedes desactivar ambas cosas en el menú de la extensión.

Solo funciona en ventanas privadas (incógnito) si lo permites en la configuración de extensiones de tu navegador. En una ventana privada oculta y omite los mismos videos y canciones, pero no se guarda nada de esa ventana: no se ponen en cola ni se envían comentarios desde ella, las suscripciones que lee allí solo se mantienen en memoria hasta que se cierra la pestaña, y no se muestra la opción «Bloquear este canal con Feedscrubber». Solo lee los datos que ya están guardados (modo, lista de bloqueo, canales añadidos manualmente y suscripciones). La detección automática de IA también oculta allí lo que encuentra, pero esos canales solo se guardan en la memoria de esa pestaña y nunca se almacenan ni se comparten.

## Qué guarda y dónde

Los datos solo se guardan en el almacenamiento de extensiones de tu navegador (en tu dispositivo).
Se guardan los siguientes datos:
- el modo elegido
- la lista de bloqueo descargada
- por cada cuenta de YouTube, los ID de los canales a los que estás suscrito y un hash corto de cada nombre de canal, bajo una clave de cuenta que es un hash unidireccional del ID de cuenta interno de YouTube (el ID en sí no se guarda)
- una cola de comentarios pendientes de enviar (solicitudes «No me interesa» y «No recomendar el canal»)
- tus canales añadidos manualmente: el ID y el nombre del canal (o su @nombre de usuario) de cada canal que hayas bloqueado con «Bloquear este canal con Feedscrubber» en el menú de YouTube o YouTube Music, cuándo lo añadiste, si ya está en la lista de bloqueo y cuándo se compartió (si activaste el envío)
- si activaste el envío, la hora del último intento de envío
- los ajustes del menú de la extensión (comentarios, detección automática de IA, bloqueo de lo que encuentra, compartir)
- los canales encontrados por la detección automática de IA, si «Bloquear con Feedscrubber los canales que encuentre» está activado: el ID y el nombre del canal, cuándo se encontró, si ya está en la lista de bloqueo y cuándo se compartió (si activaste el uso compartido)
- los ID de los canales que quitaste de tus canales bloqueados y cuándo, para que la detección automática de IA nunca vuelva a añadirlos

## Solicitudes de red
### Lista de bloqueo
Se descarga desde el repositorio público de GitHub.

### YouTube (en tu sesión iniciada)
Esta extensión lee tus suscripciones para asegurarse de no bloquear canales a los que estás suscrito. En YouTube Music, quita las canciones bloqueadas de tu fila de reproducción con la propia solicitud de YouTube para quitar una canción de la fila. Si activas los comentarios en el menú de la extensión (desactivados de forma predeterminada), también envía las propias solicitudes de comentarios de YouTube «No me interesa» y «No recomendar el canal» para los elementos bloqueados que ofrezcan esas opciones. Estas solicitudes solo van a YouTube y solo contienen lo que envían los propios botones de YouTube (el video o el canal y el código de comentario de YouTube correspondiente), exactamente como si hubieras usado esas opciones del menú tú mismo.

### Compartir los canales añadidos manualmente (opcional, desactivado de forma predeterminada)
Si activas «Compartir mis canales bloqueados con Feedscrubber» en el menú de la extensión, la extensión envía al servidor de Feedscrubber (un Cloudflare Worker) los ID de tus nuevos canales añadidos manualmente que no están en la lista de bloqueo descargada por la extensión: justo después de activar la opción y luego aproximadamente una vez al día, como máximo una vez cada 22 horas y como máximo 1024 por solicitud. Cada ID de canal se envía hasta que el servidor confirma que lo ha recibido, y después nunca más. No se envía nada más: ni nombres de canales, ni cuenta, ni suscripciones, ni historial de navegación, ni cookies. Tu navegador añade la dirección de la extensión a la solicitud (en Firefox contiene un ID aleatorio de tu instalación). El servidor solo la usa para comprobar que la solicitud procede de la extensión y no la guarda. En Firefox, la opción pide primero el permiso de datos de Firefox para la actividad en sitios web («website activity»), que puedes retirar en cualquier momento en la configuración del complemento. Los canales encontrados por la detección automática de IA y guardados con «Bloquear con Feedscrubber los canales que encuentre» se comparten de la misma manera.

Como cualquier servidor web, el servidor ve tu dirección IP mientras responde a la solicitud. No la guarda. Para limitar el spam, solo guarda un hash unidireccional del día y tu dirección IP combinados, junto con el número de solicitudes de hoy. Ese hash no permite identificarte, cambia cada día y se elimina pasados 2 días. Solo se guardan los ID de canales, sin recuentos ni fechas. Una vez al día, el servidor añade los nuevos ID de canales (solo los ID) a un archivo de un repositorio privado de GitHub que solo el desarrollador puede leer, y después los elimina del servidor. El verificador de canales del desarrollador revisa luego esos canales como cualquier otro canal. Un canal compartido solo se añade a la lista de bloqueo pública si esa revisión determina que es un canal de IA.

Al desactivar la opción, el envío se detiene de inmediato. Los ID de canales que ya se compartieron no se pueden retirar.

## Lo que no hace

- No usa herramientas de analítica
- No tiene anuncios
- No rastrea a los usuarios
- No requiere crear ninguna cuenta para funcionar
- No vende ni comparte datos (los únicos datos que pueden salir de tu dispositivo son los ID de canales del envío opcional de canales añadidos manualmente descrito arriba)
- No contiene código remoto

Aparte del envío opcional de canales añadidos manualmente, no se envía nada al desarrollador ni a terceros.

## Cambios
2026-11-29 - versión inicial
2026-12-10 - canales añadidos manualmente y su envío opcional
2026-12-16 - ventanas privadas (no se guarda nada de ellas), traducciones de esta política
2026-12-18 - detección automática de IA en tu dispositivo, los canales que encuentra se guardan y se pueden compartir como los añadidos manualmente
