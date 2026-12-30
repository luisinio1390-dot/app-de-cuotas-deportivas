# app-de-cuotas-deportivas

**Cuota justa**: probabilidades de fútbol calculadas solo con estadísticas, para Primera, Segunda, Primera Federación y Segunda Federación.

Cada partido tiene su ficha con probabilidad de victoria, goles, marcadores, rachas y enfrentamientos. En Primera y Segunda División hay además córners, tarjetas, tiros y probabilidad de gol por jugador.

## Verla en local

```
cd app && python3 -m http.server 8000
```

Y abre http://localhost:8000. Es una web estática: no necesita instalación ni claves.

## Actualizar los datos

Hacen falta Python 3, Node, `curl` y `pdftotext` (paquete `poppler-utils`).

```
python3 calendario.py          # calendario y goleadores de Primera y Segunda
python3 bajar_federacion.py    # resultados y calendario de la Federación
python3 datos.py --bajar       # resultados y estadísticas; genera los JSON de app/
node prueba.js && node prueba_fed.js && node prueba_jugadores.js
```

Las descargas van a `raw/`, que no se guarda en el repositorio.

## Qué hay

| Archivo | Para qué |
| --- | --- |
| `app/` | La web: página, modelo (`modelo.js`, `jugadores.js`), datos y escudos |
| `datos.py` | Une todas las fuentes y genera `partidos.json`, `equipos.json` y goleadores |
| `equipos.py` | Nombres de cada equipo en cada fuente |
| `calendario.py`, `leer_calendario.py` | Calendario y goleadores de fichajes.com |
| `bajar_federacion.py`, `federacion.py`, `empareja.py` | Primera y Segunda Federación. `python3 empareja.py` comprueba que las tablas cuadren |
| `prueba*.js` | Pruebas con partidos pasados: cada uno se predice solo con lo anterior |
| `escudos.py`, `escudos_mosaico.py`, `app_fuente/` | Preparación de los escudos |

## Fiabilidad

El modelo acierta el signo en el 52 % de los partidos de Primera, el 48 % de Segunda, el 47 % de Segunda Federación y el 43 % de Primera Federación, donde no mejora la regla de «gana el local». Las casas de apuestas aciertan más. No tiene en cuenta lesiones, sanciones ni alineaciones.

## Fuentes y derechos

Datos de football-data.co.uk, openfootball, fichajes.com, Wikipedia (CC BY-SA) y RFEF. Los escudos son marcas de sus clubes y se usan solo para identificar a los equipos; este repositorio no concede ningún derecho sobre ellos.
