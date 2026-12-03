# Recap para Jellyfin

Plugin de Jellyfin que genera un **resumen anual en formato stories** (al estilo de los «wrapped»)
con lo más visto y escuchado de cada usuario. Se abre en:

```
https://servidor/recap/2025
```

Cada año tiene su propia identidad visual:

| Año | Identidad |
|-----|-----------|
| **2021** | Fluidez algorítmica y «anti-diseño» cinético: cinta ondulante continua que atraviesa todos los slides, tipografía estirada tipo Word Art, degradados vibrantes y manchas difusas («audio aura»). |
| **2022** | Modularidad pop: todo encaja en una retícula de 16 columnas; cada elemento es un monograma de 4 formas exteriores × 4 interiores × 3 colores = 48 insignias. Movimiento mecánico de encaje. |
| **2023** | Brutalismo digital: sin retícula, ventanas de los 90, píxeles visibles (las portadas se cargan a baja resolución), garabatos, marquesinas, contador de visitas y fondos en mosaico. |
| **2024** | Tipografía como patrón: los dígitos del año (o la cifra protagonista) clonados a escala monumental como textura, degradados de alto contraste y bloques planos para leer el texto. |
| **2025** | Collage analógico DIY: casete con bobinas girando, CD-R rotulado, tira de película, letras recortadas, papel rasgado, cinta adhesiva, ruido y cortes de montaje / stop-motion. |
| **2026** | Cartografía topográfica: curvas de nivel generadas en tiempo real que reaccionan al audio, caja de vinilos que se hojea, sobre de cromos que se rasga (con holograma), entradas de cine y ticket impreso. |

Para otros años se reutiliza uno de los seis estilos de forma cíclica. Puedes forzar uno con `?theme=2023`.

Vistas previas (modo demo): [`docs/`](docs/).

## Qué incluye el resumen

Minutos totales (con reparto vídeo/música) · géneros · película del año y top 5 · serie del año y top 5 ·
artista del año · top canciones · top álbumes · hora y día favoritos · mes más intenso y día récord ·
racha de días seguidos · un «perfil» (criatura nocturna, modo maratón, alma melómana…) · resumen final.

### Compartir

Cada story tiene un botón **Compartir** (↑, o la tecla `S`) que genera una imagen vertical
**1080×1920**, el formato de las historias de Instagram, sin controles y con una pequeña marca
«Recap AAAA · servidor». Desde la vista previa puedes:

- **Compartir…**: en el móvil abre el menú del sistema (Instagram → Historia, X, WhatsApp, Telegram…).
- **Descargar** el PNG.
- **Copiar imagen** para pegarla directamente en X, Mastodon, etc. desde el ordenador.
- **Publicar en X** con un texto ya redactado (p. ej. «Mi canción del año: … #MiRecap2026»), y **Copiar texto**.

La imagen se genera en el navegador con [modern-screenshot](https://github.com/qq15725/modern-screenshot)
(MIT, incluida en el plugin); nada sale de tu servidor hasta que tú lo compartes.

Mientras se ven las stories suena de fondo la canción más escuchada del año (botón ♪ para silenciar).
Controles: tocar a la derecha/izquierda (o ← →), mantener pulsado para pausar, espacio, `M` para silenciar.

## Instalación

### Desde Jellyfin (recomendado)

1. *Panel de control → Plugins → Catálogo → ⚙ (Repositorios) → +*
2. Nombre: `Recap` · URL:
   ```
   https://raw.githubusercontent.com/euskonet/jellyfin-plugin-recap/main/manifest.json
   ```
3. Vuelve al *Catálogo*, busca **Recap** e instálalo.
4. Reinicia Jellyfin.

Requiere **Jellyfin 12.0** o posterior (cualquier 12.x). Jellyfin avisará de las actualizaciones.

### Manual

Descarga `recap_X.Y.Z.0.zip` de [Releases](https://github.com/euskonet/jellyfin-plugin-recap/releases) y descomprímelo en
`<carpeta de datos de Jellyfin>/plugins/Recap/` (en Docker: `/config/plugins/Recap/`). Reinicia.

### Compilar

Requiere el SDK de .NET 10:

```bash
./build.sh        # → dist/recap_<VERSION>.0.zip
```

### Publicar una versión nueva

Cambia el número en el fichero `VERSION` (p. ej. `1.1.0`) y súbelo a `main`; el mensaje del commit
se usa como nota de la versión:

```bash
echo 1.1.0 > VERSION
git commit -am "Nuevo tema 2027"
git push
```

La GitHub Action compila el plugin, crea la release (y su etiqueta `v1.1.0`) y actualiza
`manifest.json`; los servidores con el repositorio añadido verán la actualización.
También funciona subiendo una etiqueta `vX.Y.Z`.

## De dónde salen los datos

Jellyfin no guarda un histórico de reproducciones, así que el plugin combina tres fuentes
(configurable en la página del plugin):

1. **Registro propio** (activado por defecto): desde que instalas el plugin, cada reproducción se guarda
   con sus metadatos en `<datos>/data/recap/plays-AAAA.jsonl`. El recap sobrevive aunque borres contenido.
2. **Playback Reporting**: si tienes ese plugin, se lee su `playback_reporting.db`, así que **los años
   anteriores también funcionan** desde el primer día.
3. **Estimación**: si no hay histórico, se usa la fecha de última reproducción y el contador de cada
   elemento (el resumen muestra «estimado»).

En modo *Automático* se usa la fuente con más reproducciones del año.

## Autenticación

La página `/recap/AAAA` es pública pero las estadísticas (`/recap/api/AAAA`) requieren sesión.
Si ya has iniciado sesión en la web de Jellyfin en el mismo dominio, el recap reutiliza esa sesión;
si no, muestra un formulario de acceso. Cada usuario solo ve su propio resumen (los administradores
pueden ver el de otros con `?user=ID` si lo activas).

`?demo=1` muestra datos ficticios sin sesión, útil para ver los diseños (desactivable).

## Opciones

| Opción | Por defecto |
|---|---|
| Registrar reproducciones | Sí |
| Origen de los datos | Automático |
| Segundos mínimos para contar una reproducción | 30 |
| Zona horaria para horas/días | la del servidor |
| Admins pueden ver otros usuarios | No |
| Modo demo | Sí |

## Estructura

```
Jellyfin.Plugin.Recap/
  Plugin.cs, PluginServiceRegistrator.cs
  Api/RecapController.cs        rutas /recap, /recap/{año}, /recap/assets/*, /recap/api/{año}
  Data/PlaybackTracker.cs       escucha PlaybackStart/Stopped y guarda en PlayLog
  Data/PlaybackReportingSource  lector de playback_reporting.db
  Data/UserDataSource.cs        estimación a partir de datos de usuario
  Stats/RecapStatsService.cs    agregación (tops, horas, meses, rachas…)
  Web/core.js, core.css         motor de stories (barras, gestos, audio, auth)
  Web/themes/yAAAA.js           un fichero autocontenido por identidad visual
```

Añadir un año nuevo = crear `Web/themes/y2027.js` con `Recap.registerTheme(2027, {...})` y
añadirlo a la lista `THEMES` de `core.js`.

## Notas

- Las fuentes se cargan de Google Fonts; sin conexión se usan fuentes del sistema.
- Compilado contra Jellyfin 12.0, así que funciona en cualquier 12.x. Probado con 12.2 y 12.4 (Docker oficial): instalación, registro de reproducciones, API,
  inicio de sesión, reutilización de la sesión web y audio de fondo.

## Licencia

GPL-3.0 (como la plantilla oficial de plugins de Jellyfin, que enlaza con bibliotecas GPL del servidor).
