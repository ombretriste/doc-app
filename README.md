# DocCTRL

*by OmT Finance*

Versión **0.12.1** (se muestra en la pantalla de inicio). Las correcciones y ajustes suben el último número (0.1.1); las novedades, el del medio (0.2.0).

App web instalable (PWA) para tener a mano los documentos y datos del día a día de una persona, una pareja o una familia (DNI, carnet de conducir, seguros, ITV, garantías…), con sus fotos y avisos de vencimiento.

## Estilo (desde la 0.9.0, como UnderCTRL 2.0, PayCTRL 2.0 y el resto de apps)

- **Estilo Apple por defecto**: fondo liso negro o gris claro, partidas agrupadas por categoría en tarjetas con separadores, iconos en cuadrados con los colores del sistema, cifras en SF Pro Rounded, barras de material translúcido (`html[data-ui="apple"]`, bloque al final de `styles.css`). El **estilo OmT** de siempre (fondos de color) queda como opción en ⋯ → Ajustes → Opciones de visualización (`display.ui`, también en `boot.js` antes de pintar).
- **Icono nuevo**: tarjeta de identidad blanca sobre un cuadrado con degradado naranja y ámbar (`logoSVG`, `icons/icon.svg`; PNG con `qlmanage -t -s 512` + `sips`, el maskable con el dibujo al 80 %).
- **Entrada el doble de rápida**: el icono aparece, se dibuja la tarjeta, salen la persona y las líneas, y lo recorre un brillo (`.lg-*` en `.splash`); el cristal dura 0,7 s. `SHINE_DELAY_MS`/`SHINE_CYCLE_MS` en `app.js` deben coincidir con `.lg-shine`. Con nivel de seguridad, el botón de Face ID, huella o código sigue igual.
- Fondos OmT con colores más vivos y distintos entre sí.
- **Instrucciones de uso** en el menú ⋯ (apartados plegables).

## Funcionamiento

- Pantalla de inicio sin botón: el logo aparece (el arco se dibuja), se ve un instante y se pasa sola a la app con una transición de cristal difuminado (≈2,9 s; más corta si se abre desde un aviso). Siempre en vertical.
- **Nivel de seguridad** (menú ⋯, opcional y de cada dispositivo), como en UnderCTRL y PayCTRL: *Sin protección* (por defecto: se entra sola), *Face ID / huella* (passkey con WebAuthn) o *Código numérico* de 4 a 12 cifras (se guarda solo un hash PBKDF2 con sal). Con seguridad, la pantalla de inicio enseña el botón «Entrar con …»; al volver a la app pasados 2 minutos se bloquea otra vez, y el menú ⋯ añade «Bloquear». Para cambiar de nivel se pide antes el método actual. Claves `docctrl:security`, `docctrl:pin`, `docctrl:cred`, `docctrl:session`.
- **Resumen** (desde la 0.11.0, como TaskCTRL): tarjetas de color que se deslizan a los lados (y solas cada 5 s, con puntos debajo). Primero un **aviso** por cada partida vencida (roja) o que vence dentro de su aviso (naranja), con su emoji, cuándo vence, la fecha y de quién es; al tocarlo se abre su ficha. Después, una tarjeta por **persona** y otra para **Común** con cuántos documentos hay, cuántos por categoría, su estado y cuántas fotos y archivos; al tocarla sale un **resumen emergente** (como el del próximo viaje en TripCTRL) con lo próximo que vence y todos sus documentos por categoría, cada uno con acceso a su ficha, y «Ver en la lista» (filtra por esa persona).
- **Personas**: filtro por persona (más «Común» para lo que es de todos). Se gestionan en el menú ⋯ → Ajustes → Personas.
- **Buscador** por nombre, número, compañía, notas…
- **Partidas** agrupadas por categoría:
  - Identidad: DNI, pasaporte, carnet de conducir, NIE/TIE, tarjeta sanitaria, tarjeta sanitaria europea, Seguridad Social.
  - Vehículos: vehículo e ITV, seguro del vehículo, impuesto de circulación.
  - Hogar: seguro de hogar, alquiler o hipoteca, suministros, revisión de caldera o gas.
  - Salud y seguros: seguro médico, seguro de vida, ficha médica.
  - Finanzas: recibo o pago periódico, cuenta bancaria, tarjeta bancaria (solo los últimos 4 dígitos).
  - Otros: garantía, suscripción, mascota, carnet de socio, otro documento.
- Cada partida tiene sus campos, un nombre opcional, notas y **fotos y archivos**: las fotos se reducen a 1800 px en JPEG; los PDF y demás archivos se guardan tal cual (hasta 25 MB cada uno). La fecha marcada con 🔔 es la que genera el aviso.
- **Ficha**: tocar un dato lo copia; los teléfonos tienen botón de llamar; fotos y archivos se ven igual: con miniatura (la 1.ª página de los PDF, guardada en IndexedDB `meta` → `thumb:id`) y, al tocarlos, a pantalla completa (PDF con pdf.js, en `vendor/`; imágenes y textos), también desde el formulario al añadirlos. Arriba, **Compartir** (menú del sistema) y **Descargar**. **Recordatorio** descarga un evento `.ics` para el calendario, con avisos con la antelación elegida y una semana antes.
- **Repetición**: recibos, seguros, suscripciones, impuesto de circulación, caldera y vacunas pueden repetirse (cada mes, 2, 3, 6, 12 o 24 meses); al pasar la fecha saltan solos a la siguiente.
- **Avisos**: cada partida avisa con su antelación (se cambia al editarla: automático, 0–180 días o sin avisos), una semana antes y el mismo día. Por defecto: DNI, pasaporte, NIE y carnet 90 días; seguros, ITV, garantías y tarjetas 30; impuesto de circulación y mascota 15; suscripciones 7; recibos 3; el resto, la antelación general (⋯ → Ajustes → Avisos).
- Menú ⋯ por bloques desplegables (desde la 0.12.0, como UnderCTRL; solo uno abierto a la vez): **Ajustes** (Personas, Avisos, Opciones de visualización —oscuro/claro/automático, estilo Apple u OmT y cuatro fondos—, Nivel de seguridad), **Nube y copias** (Sincronización en la nube, Exportar copia, Importar copia), **Ayuda** (Instrucciones de uso, Información) y, con seguridad activada, **Bloquear** suelto al final.

## Notificaciones push

Mismo diseño que TaskCTRL (`api/push.js`, sin dependencias: firma VAPID con WebCrypto):

1. La app calcula los avisos de los próximos 400 días, guarda su texto en IndexedDB (`docctrl` → `meta` → `reminders`) y sube a `api/push` **solo los días** en que toca avisar (nunca nombres ni números).
2. El cron de Vercel (`vercel.json`) llama a `/api/push?run` una vez al día (07:00 UTC: 9:00 en verano, 8:00 en invierno) y el servidor manda un push vacío a cada dispositivo al que le toca.
3. El service worker recibe el push, lee los avisos del móvil y muestra la notificación (hasta 3 sueltas o un resumen). Al tocarla se abre la ficha de la partida.

En iPhone/iPad hace falta iOS 16.4 o posterior y abrir la app desde el icono de la pantalla de inicio. Los avisos se activan en cada dispositivo por separado (⋯ → Ajustes → Avisos). Alternativa sin servidor: ⋯ → Ajustes → Avisos → «Añadir todo al calendario» (`.ics` con alarmas).

## Sincronización en la nube

Igual que TaskCTRL y PayCTRL (`api/sync.js`): usuario y contraseña derivan con PBKDF2 una clave de acceso y otra de cifrado (sales `docctrl-…`), los datos se cifran con AES-GCM en el dispositivo y el servidor solo guarda bloques ilegibles. Se fusiona partida a partida (gana el cambio más reciente, los borrados se respetan). Las fotos y archivos se cifran y suben uno a uno, en trozos de 900 KB (`id`, `id-1`, `id-2`…; `file-put/get/list/del`). Crear cuenta pide la misma clave de registro que UnderCTRL.

## Configuración en Vercel

1. **Storage → Upstash Redis**: conecta la misma base de datos que usan las otras apps (las claves de DocCTRL empiezan por `doc:`) y vuelve a desplegar.
2. Comprueba `https://<tu-app>.vercel.app/api/push` y `/api/sync`: deben decir `"configured": true`. Si no, revisa que la base de datos esté conectada al proyecto y vuelve a desplegar.
3. El cron diario se crea solo con `vercel.json`. (Opcional: un cron en cron-job.org a `/api/push?run` lo hace más puntual.)

Los datos se guardan en el propio dispositivo: los campos en `localStorage` (`docctrl:v1`) y las fotos en IndexedDB (`docctrl`). La copia exportada es un `.json` cifrado con contraseña, con todo (fotos y archivos incluidos). Con la sincronización activada, se suben a la nube cifrados.

## Seguridad

- **En el dispositivo**: los datos están en `localStorage` e IndexedDB del navegador, aislados de otras webs y apps y protegidos por el bloqueo del móvil. El nivel de seguridad de la app (Face ID o código) impide abrirla, pero no cifra lo guardado.
- **En la nube**: todo (datos, fotos y archivos) se cifra en el dispositivo (AES-GCM, clave PBKDF2 de 310 000 iteraciones a partir de la contraseña); el servidor solo ve bloques ilegibles y limita los intentos de contraseña (`api/_guard.js`): 10 fallos cada 15 minutos por cuenta y conexión, y 200 por hora por cuenta sumando todas, que solo frenan a conexiones desconocidas (así nadie puede dejarte fuera de tu cuenta). TripCTRL y TaskCTRL comparten esos contadores al leer DocCTRL. Los avisos push solo conocen los días en que toca avisar, solo se envían a los servicios de los navegadores (Apple, Google, Mozilla, Microsoft), con un máximo de 20 dispositivos nuevos por conexión y hora, y `?run` no hace nada si la pasada anterior empezó hace menos de un minuto.
- **Política de seguridad (CSP) y cabeceras** en `vercel.json`, como en UnderCTRL: solo se ejecuta código de la propia app (nada en línea: lo que iba en `index.html` está en `boot.js`), solo se conecta a su propio servidor, no se puede incrustar en otra web (`frame-ancestors 'none'`), `nosniff` y `no-referrer`. pdf.js funciona sin `eval` (`isEvalSupported: false`).
- **Copia exportada** (⋯ → Nube y copias → Exportar copia): se cifra con una contraseña que se elige al exportar (AES-GCM, clave PBKDF2-SHA256 de 310 000 iteraciones con sal aleatoria; formato `{app, enc: 1, kdf: {iter, salt}, iv, ct}`). Sin la contraseña no se puede abrir ni recuperar. Al importar se pide la contraseña; las copias antiguas sin cifrar se siguen pudiendo importar.

## Analítica

Vercel Web Analytics (se activa en la pestaña Analytics del proyecto de Vercel, sin cookies). La app es una sola página, así que cada función se cuenta como una página virtual con `track()` en `app.js`. Solo se envía el nombre de la función, nunca datos de la app, y `beforeSend` (en `index.html`) quita de la dirección lo que va tras `?` o `#`.

## Desarrollo

Sitio estático sin dependencias ni paso de compilación:

```bash
python3 -m http.server 8000
```

Al cambiar archivos, sube `APP_VERSION` en `app.js`, la línea de versión de este README y la versión de `CACHE` en `sw.js`.

## Despliegue

Importa el repositorio en [Vercel](https://vercel.com/new) con el preset **Other** (sin comando de compilación). Cada `git push` a `main` se despliega automáticamente.
