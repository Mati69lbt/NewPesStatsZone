# INFORME DEL PROYECTO — pesstatszone

> Generado para que otra IA (o persona) pueda retomar el proyecto sin contexto previo. Todo lo aquí escrito está verificado contra el código y git; donde no se pudo deducir, se indica "no determinado".

---

## 1. Qué es el proyecto

**PES Stats Zone** es una app web de estadísticas para un grupo de fútbol amateur (jugado en PES/eFootball entre amigos). Permite:

- Registrar partidos (rival, torneo, condición, titulares/suplentes, goles, asistencias, expulsiones).
- Gestionar plantel de jugadores, club propio y formaciones tácticas.
- Explotar esos datos crudos en decenas de vistas estadísticas: goleadores históricos, asistencias, rachas (actuales y avanzadas), versus entre jugadores/clubes, rivales frecuentes, capitanes, campeonatos, palmarés, títulos, récord personal, "villanos" (rivales que más golean), expulsiones, etc.

**Problema que resuelve:** evita llevar estas estadísticas a mano (planillas) — centraliza la carga de partidos y automatiza todo el cálculo derivado (rachas, promedios, rankings, comparativas) con una UI pensada para consulta rápida en PC y celular.

Multiusuario por diseño: cada usuario autenticado tiene su propio set de datos aislado (no hay datos globales compartidos entre cuentas).

---

## 2. Stack, dependencias y cómo correrlo

### Stack
- **Vite 8** + `@vitejs/plugin-react` — build tool.
- **React 19** + **react-router-dom 7** (`HashRouter`, porque se despliega a GitHub Pages, que no sirve rutas arbitrarias).
- **Tailwind CSS 4**, config CSS-first vía `@tailwindcss/vite` (no hay `tailwind.config.js`; la config vive en `src/index.css`).
- **Firebase** (`firebase/app`, `firebase/auth`, `firebase/firestore`) — backend de datos y autenticación.
- **Notiflix** + **react-toastify** — notificaciones (`ToastContainer` montado en `App.jsx`, tema oscuro).
- **ESLint 10** (flat config en `eslint.config.js`) con `eslint-plugin-react-hooks` y `eslint-plugin-react-refresh`.
- **gh-pages** — publicación del build a GitHub Pages.

### package.json (resumen)
```json
{
  "name": "pesstatszone",
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "predeploy": "npm run build",
    "deploy": "gh-pages -d dist",
    "lint": "eslint .",
    "preview": "vite preview"
  },
  "dependencies": {
    "firebase": "^12.17.0",
    "notiflix": "^3.2.8",
    "react": "^19.2.8",
    "react-dom": "^19.2.8",
    "react-router-dom": "^7.18.2",
    "react-toastify": "^11.1.0"
  },
  "devDependencies": {
    "@eslint/js", "@tailwindcss/vite", "@types/react", "@types/react-dom",
    "@vitejs/plugin-react", "eslint", "eslint-plugin-react-hooks",
    "eslint-plugin-react-refresh", "gh-pages", "globals", "tailwindcss", "vite"
  }
}
```
No hay dependencias de testing (`vitest`, `jest`, `@testing-library/*`) en ninguna lista.

`vite.config.js`:
```js
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/NewPesStatsZone/'
})
```

### Cómo correrlo
1. `npm install`
2. Crear `.env` en la raíz con las variables `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID` (no versionado — pedir valores al dueño del proyecto Firebase).
3. `npm run dev` → servidor Vite en local (puerto por defecto, ver consola).
4. `npm run build` → build de producción en `dist/`.
5. `npm run preview` → sirve el build localmente.
6. `npm run deploy` → build + publica `dist/` a GitHub Pages vía `gh-pages`.
7. `npm run lint` → ESLint sobre todo el proyecto.

No hay test runner configurado (confirmado: sin `vitest`/`jest` en dependencias, sin config de test, sin carpeta `__tests__`, sin archivos `*.test.js`).

---

## 3. Estructura de carpetas (una línea por archivo)

### Raíz
- `src/App.jsx` — componente raíz, declara todas las rutas (ver sección 10) + `ToastContainer`.
- `src/main.jsx` — entry point, monta `App` (con `HashRouter`, según CLAUDE.md).
- `CLAUDE.md` — documentación de arquitectura para IAs/devs (ya existente, usada como fuente de verificación en este informe).
- `spec/` — carpeta con specs adicionales (incluye `RACHAS_SEQUIA_SPEC.md`); no explorada en detalle en este informe.

### `src/config/`
- `firebase.js` — inicializa Firebase App, Auth y Firestore desde variables `VITE_FIREBASE_*` (sin valores hardcodeados).
- `index.js` — barrel vacío (`export {}`), no usado.

### `src/services/` (acceso a Firestore — patrón subscribeToX/addX/updateX/deleteX)
- `matchesService.js` — CRUD + `subscribeToMatches` sobre `users/{uid}/partidos`, orden `fecha desc`.
- `playersService.js` — CRUD + `subscribeToPlayers` sobre `users/{uid}/jugadores`, orden `nombre`; incluye `deleteAllPlayers` (batch).
- `clubService.js` — `updateClub`/`subscribeToClub`, guarda `club` como campo del doc `users/{uid}` (merge).
- `tournamentsService.js` — gestiona `users/{uid}/torneos/{torneo}`: `updateTournamentResult`, `updateTournamentTipo`, `subscribeToTournamentResults`.
- `formationsService.js` — CRUD + subscribe sobre `users/{uid}/formaciones`, incluye `deleteAllFormations` (batch).
- `index.js` — barrel vacío.

### `src/hooks/` (patrón `use*.js` envolviendo `subscribeToX`)
- `useMatches.js`, `usePlayers.js`, `useClub.js`, `useTournamentResults.js`, `useFormations.js` — mismo esqueleto: `useState` + `useEffect` indexado por `uid`; si `uid` es falsy, devuelven estado vacío sin suscribirse.
- `useCurrentUser.js` — envuelve `onAuthStateChanged(auth, setUser)`.
- `useDarkMode.js` — maneja tema claro/oscuro con `localStorage` + `prefers-color-scheme`, togglea clase `dark` en `document.documentElement`.
- `index.js` — barrel vacío.

### `src/pages/` (27 páginas)
- `LoginPage.jsx` / `RegisterPage.jsx` — auth (`signInWithEmailAndPassword` / `createUserWithEmailAndPassword`).
- `FormacionPage.jsx` — gestión de club, plantel y formaciones.
- `RegistrarPartidoPage.jsx` — alta/edición de partidos (titulares, suplentes, incidencias, goles).
- `PartidosPage.jsx` — listado de partidos agrupados por torneo.
- `VersusPage.jsx` — comparación general/local/visitante/neutral vs rival.
- `RivalesFrecuentesPage.jsx` — récord por rival frecuente.
- `NextMatchPage.jsx` — stats de cara al próximo partido vs un rival.
- `TemporadasPage.jsx` / `TemporadasTablaPage.jsx` — stats por temporada (dos formatos).
- `ClubesPage.jsx` — stats comparativas por club.
- `Ultimos10Page.jsx` — rachas (últimos 10 resultados + rachas actuales/avanzadas).
- `CapitanesPage.jsx` / `CapitanesResumenPage.jsx` / `CapitanesComparativaPage.jsx` — stats por capitán.
- `CampeonatosPage.jsx` — tarjetas de campeonatos por temporada.
- `GoleadoresPage.jsx` — goleadores históricos + mejores años (usa `MejoresAniosTable`).
- `AsistenciasPage.jsx` — tabla de asistencias.
- `GoleadoresCampeonatoPage.jsx` — goleadores/asistencias por campeonato.
- `EstadisticasPeriodoPage.jsx` — stats agrupadas por período, filtro por club.
- `RachasSequiaPage.jsx` — rachas de sequía de gol por jugador.
- `VillanosPage.jsx` — goleadores/asistidores rivales que más les marcaron.
- `ExpulsionesPage.jsx` — expulsados propios y "carniceros" rivales.
- `PalmaresPage.jsx` / `TitulosPage.jsx` — palmarés y títulos ganados.
- `RecordPersonalPage.jsx` — récord general/local/visitante.
- `GoleadoresAsistenciasGlobalPage.jsx` — ranking global por club.
- `index.js` — barrel vacío.

### `src/components/` (67 componentes)
Componentes de presentación pura (no acceden a Firestore). Destacados:
- `Accordion.jsx`, `Modal.jsx`, `Loader.jsx`, `ThemeToggle.jsx`, `Navbar.jsx` — UI genérica.
- `MatchForm.jsx`, `MatchPlayerIncidentCard.jsx`, `MatchPreviewCard.jsx`, `InlineDateEditor.jsx` — alta de partidos.
- `PlayerForm.jsx`, `PlayerList.jsx`, `ClubForm.jsx`, `FormationCard.jsx`, `FormationEditor.jsx` — plantel/formaciones.
- `GoleadoresTable.jsx`, `GoleadoresHistoricoTable.jsx`, `GoleadoresAsistenciasGlobalTable.jsx`, `AsistenciasTable.jsx`, `ScorersTable.jsx` — tablas de goleadores/asistencias.
- `MejoresAniosTable.jsx` — tabla "mejores años" (detalle en sección 4).
- `JugadoresRachaGolTable.jsx`, `RachaSequiaTable.jsx`, `RachaActualCard.jsx`, `RachaCategoriaList.jsx`, `RachasActualesSection.jsx`, `RachasAvanzadasSection.jsx`, `StreakBalls.jsx`, `StreakCard.jsx`, `StreakRow.jsx` — rachas.
- `CapitanesResumenTable.jsx`, `CapitanComparativaTable.jsx` — capitanes.
- `ClubesTable.jsx`, `EstadisticaPeriodoTable.jsx`, `EstadisticaPeriodoGroup.jsx` — clubes/períodos.
- `VersusStatCell.jsx`, `VersusStatDetail.jsx`, `VersusSummaryMatrix.jsx`, `VersusCompactStat.jsx`, `NextMatchCard.jsx`, `NextMatchSummaryTable.jsx`, `RivalResumenCard.jsx` — enfrentamientos.
- `PalmaresCard.jsx`, `TituloCard.jsx`, `TournamentGroup.jsx`, `TemporadaGroup.jsx`, `TemporadaGroupTabla.jsx`, `CampeonatoCard.jsx`, `CampeonatoStatsGroup.jsx`, `CampeonatoStatsTable.jsx` — campeonatos/palmarés.
- `VillanosTable.jsx`, `ExpulsionesTable.jsx` — rivales/expulsiones.
- `MatchCardMobile.jsx`, `MatchRow.jsx`, `RecordPersonalRow.jsx`, `TablaResumenRow.jsx`, `TruncatedName.jsx` — presentación de filas/cards.
- Barras de ordenamiento: `GoleadoresSortBar.jsx`, `AsistenciasSortBar.jsx`, `ClubesSortBar.jsx`, `CapitanesResumenSortBar.jsx`, `PlantelSortBar.jsx`.
- `CondicionTabs.jsx` — tabs General/Local/Visitante reutilizables en toda la app.
- `index.js` — barrel vacío.

### `src/utils/` (31 archivos — cálculo puro, sin React/Firestore)
- `clubColors.js` — `buildClubColorMap` (detalle en sección 6).
- `dateFormat.js` — `formatDateDisplay`, `formatDateShort`, `getTemporadaLabel`, `diffDays`, `formatDuracionDias`.
- `matchDisplay.js` — `getMatchResultado`, `getScoreboard`, `buildGoleadoresLabel`, `buildAsistentesLabel`, `getStreakBreakdown`, `splitLabelLines`.
- `goleadoresHistoricoStats.js` — stats históricas de goleadores (detalle en sección 4, modificado).
- `goleadoresAsistenciasGlobalStats.js` — ranking global de goleadores/asistentes por club.
- `rachasAvanzadasStats.js` — rachas de equipo (invicto, victorias, anotadora, etc.) y rachas de jugadores (detalle sección sobre "racha anotadora" en el historial de esta conversación).
- `rachasActualesStats.js` — rachas actuales (equipo y capitán).
- `rachaSequiaStats.js` — días sin convertir gol por jugador.
- `versusStats.js` — motor de stats versus/temporada/clubes (`computeStats`, `buildScorersRows`, `buildAssistsRows`).
- `periodoStats.js` — agrupación de stats por período/año.
- `recordPersonalStats.js` — PJ/G/E/P/GF/GC por condición y torneo.
- `palmaresStats.js` — `buildPalmares`, `buildTitulos`.
- `villanosStats.js` — rivales que más convirtieron/asistieron contra el club.
- `expulsionesStats.js` — expulsados propios y "carniceros" rivales.
- `streakStats.js` — últimos 10 resultados (general/local/visitante).
- `sortPlayers.js`, `positionOrder.js`, `positionColors.js` — orden/color de jugadores por posición.
- `activeClub.js` — helper de resaltado de club activo (`isActiveClub`, `ACTIVE_CLUB_TEXT_CLASS`).
- `textFormat.js` — `toTitleCase`.
- `estadisticasVistas.js` — array `VISTAS` para selector de navegación entre páginas de stats.
- Archivos `*SortOptions.js` (`goleadoresSortOptions.js`, `asistenciasSortOptions.js`, `clubesSortOptions.js`, `capitanesResumenSortOptions.js`, `plantelSortOptions.js`) — opciones de ordenamiento por tabla.
- `index.js` — barrel vacío.

### Barrels sin usar
Los 5 `index.js` (`components`, `hooks`, `pages`, `services`, `utils`) están vacíos (`export {}`). Todo el código importa directo del archivo concreto, nunca del barrel (confirmado, consistente con CLAUDE.md).

---

## 4. Componentes principales

### `MejoresAniosTable.jsx` (`src/components/MejoresAniosTable.jsx`)

**Props:**
```js
function MejoresAniosTable({
  rows,
  valueKey = 'goles',
  valueLabel = 'Goles',
  valueColorClass = 'text-lime-600 dark:text-lime-400',
})
```
- `rows`: array `{ periodo, pj, club, promedio, [valueKey]: number }`.
- `valueKey`/`valueLabel`/`valueColorClass`: permiten reutilizar el componente para "Goles" o "Goles Recibidos" (lo usa `GoleadoresPage.jsx` dos veces con distinta config).

**Qué hace:** tabla de "mejores años" (top 15) con columnas Pos / Año / Club / PJ / valor / Promedio; ordenamiento interactivo por columna (toggle asc/desc); resalta el período más reciente; medallas 🥇🥈🥉 en el top 3; columna "Club" (agregada en el cambio sin commitear) lista los clubes del período separados por coma, coloreados vía `buildClubColorMap`.

**Origen de los datos:** no accede a Firestore ni hooks — recibe todo por props (componente de presentación pura). Lo consume `GoleadoresPage.jsx`, que llama a `buildMejoresAniosGoleadores`/`buildGolesRecibidosPorAnio` de `goleadoresHistoricoStats.js` y pasa el resultado como `rows`.

---

## 5. Fuentes de datos y formato

Todo vive en Firestore bajo `users/{uid}/<colección>`. Al leer (`subscribeToX`), cada doc se mapea a `{ id: docSnap.id, ...docSnap.data() }`.

### Ejemplo de "partido" (`users/{uid}/partidos`)
Construido en `RegistrarPartidoPage.jsx` antes de `addMatch`/`updateMatch`:
```js
{
  fecha: '2026-05-09',                 // string ISO 'YYYY-MM-DD'
  rival: 'Boca Juniors',
  torneo: 'Liga 2026',
  condicion: 'local',                  // 'local' | 'visitante' | 'neutral'
  club: 'Atlético Madrid',
  capitanId: 'abc123',
  capitanNombre: 'S. Agüero',
  titulares: [ { id, nombre, dorsal, posicion }, /* 11 */ ],
  suplentes: [ { id, nombre, dorsal, posicion } ],
  incidenciasClub: [
    { id, nombre: 'A. Griezmann', goles: 2, asistencias: 1, expulsado: false,
      golMarcado: true, dobleteMarcado: true, hatTrickMarcado: false }
  ],
  incidenciasRival: [ /* misma forma */ ],
  autogolesFavor: 0,
  autogolesContra: 0,
  golesClub: 3,     // derivado: suma incidencias + autogoles
  golesRival: 1,    // derivado
}
```

### Ejemplo de "jugador" (`users/{uid}/jugadores`)
Construido en `FormacionPage.jsx`:
```js
{
  nombre: 'A. Griezmann',
  dorsal: 7,
  posicion: 'EXI',   // uno de: PT, DEF, LD, LI, MCD, MC, MO, EXI, EXD, CD, SD
}
```
En listas de titulares/suplentes de un partido se usa un subconjunto: `{ id, nombre, dorsal, posicion }`.

No hay API externa ni JSON estático — toda la data persiste y se sincroniza en tiempo real vía Firestore (`onSnapshot`).

---

## 6. Funciones y utilidades clave

### `buildClubColorMap` (`src/utils/clubColors.js`)
```js
export function buildClubColorMap(clubNames) {
  // 1. Dedupea y ordena alfabéticamente los nombres de club.
  // 2. Por cada club: index = hash(nombre) % PALETA.length (32 colores hex).
  // 3. Si el color ya fue usado, avanza al siguiente índice (resolución de colisión).
  // 4. Devuelve Map<clubName, colorHex>.
}
```
Asigna color determinístico por nombre de club, sin repetir mientras no se agote la paleta.

**Usado en** (todas vía `useMemo`, recalculado al cambiar `rows`):
`CapitanesResumenTable.jsx`, `ClubesTable.jsx`, `EstadisticaPeriodoTable.jsx`, `GoleadoresAsistenciasGlobalTable.jsx`, `GoleadoresHistoricoTable.jsx`, `JugadoresRachaGolTable.jsx`, `MejoresAniosTable.jsx`, `RachaCategoriaList.jsx`.

Patrón: si `row.club` es un string con varios clubes separados por `", "` (jugador que pasó por más de un club en el período), se usa `rows.flatMap(row => row.club.split(', '))`; si `row.club` es un club único por fila, se usa `rows.map(row => row.club)` directo.

### `TD_NUM_CLASSES` / `NUM_TD_CLASSES`
**No es una constante compartida.** Cada componente de tabla la define localmente como constante de módulo con sus propias clases Tailwind (convención repetida, no un import centralizado). Ejemplos:
- `GoleadoresHistoricoTable.jsx:11` — `TD_NUM_CLASSES = \`${TD_CLASSES} text-center whitespace-nowrap\``
- `MejoresAniosTable.jsx:21` — `TD_NUM_CLASSES = 'w-12 whitespace-nowrap px-1 py-2 text-center text-xs md:w-16 md:px-3 md:py-3 md:text-sm'`

La mayoría de las tablas (`AsistenciasTable`, `GoleadoresTable`, `CampeonatoStatsTable`, `ExpulsionesTable`, `RachaSequiaTable`, `VillanosTable`, `JugadoresRachaGolTable`, `GoleadoresAsistenciasGlobalTable`) siguen el mismo patrón: pares `NUM_TH_CLASSES`/`NUM_TD_CLASSES` hardcodeados por archivo.

### `buildRachasAvanzadas` / `buildJugadoresRachas` (`src/utils/rachasAvanzadasStats.js`)
Motor de rachas de equipo (invicto, victorias, racha anotadora, recibe goles, valla invicta, sequía colectiva) y de jugadores (racha anotadora individual). Detalle de funcionamiento y observaciones de diseño ya discutidas en esta conversación (ver más abajo, sección 8).

### Patrón de servicios (confirmado)
```js
// matchesService.js
export function subscribeToMatches(uid, onChange) {
  const q = query(matchesCollection(uid), orderBy('fecha', 'desc'))
  return onSnapshot(q, (snap) => onChange(snap.docs.map(d => ({ id: d.id, ...d.data() }))))
}
export async function addMatch(uid, match) { await addDoc(matchesCollection(uid), match) }
export async function updateMatch(uid, matchId, match) { await updateDoc(doc(db, 'users', uid, 'partidos', matchId), match) }
export async function deleteMatch(uid, matchId) { await deleteDoc(doc(db, 'users', uid, 'partidos', matchId)) }
```
Mismo esqueleto en `playersService.js` (+ `deleteAllPlayers` batch), `formationsService.js` (+ `deleteAllFormations` batch); `clubService.js` usa doc único con `setDoc(..., {merge:true})`; `tournamentsService.js` usa doc por torneo dentro de subcolección.

### Patrón de hooks (confirmado)
```js
function useMatches(uid) {
  const [matches, setMatches] = useState([])
  useEffect(() => {
    if (!uid) { setMatches([]); return }
    return subscribeToMatches(uid, setMatches)
  }, [uid])
  return matches
}
```
Mismo esqueleto en `usePlayers`, `useFormations`, `useTournamentResults` (cambia solo el estado inicial). `useCurrentUser` y `useDarkMode` son hooks "especiales" fuera de este patrón.

---

## 7. Convenciones de estilo

- **Tailwind CSS 4**, config CSS-first (sin `tailwind.config.js`, revisar `src/index.css`).
- **Dark-mode first**: `useDarkMode` + clases `dark:` en todos los componentes.
- **100% responsive**: breakpoints `sm:`/`md:`/`lg:` en casi todas las clases.
- **Estética**: deportiva, minimalista (bordes redondeados `rounded-lg`, bordes sutiles `border-zinc-200`/`dark:border-zinc-700`, filas alternadas `odd:bg-white even:bg-gray-100`, hover `hover:bg-lime-50`).
- **Color de acento**: lima (`lime-400`/`lime-600`) para valores destacados, badges activos y highlights.
- **Colores por club**: determinísticos vía `buildClubColorMap` (hash + paleta de 32 colores), no hardcodeados por nombre de club.
- **Clases numéricas de tabla** (`TD_NUM_CLASSES`/`NUM_TD_CLASSES`): duplicadas por archivo, no centralizadas (ver sección 6).
- **Mensajes de usuario y commits**: en español.

---

## 8. Decisiones de diseño (deducidas del código / git)

- **Multiusuario vía namespace `users/{uid}/...`**: aísla datos sin necesidad de reglas de autorización complejas por documento — toda la seguridad se apoya en que cada usuario solo puede leer su propio subárbol.
- **`HashRouter` en vez de `BrowserRouter`**: requerido porque GitHub Pages no sirve rutas arbitrarias del lado del servidor.
- **Componentes de presentación sin acceso a Firestore**: fuerza una capa de cálculo en `utils/` + composición en `pages/`, facilitando testear la lógica de stats de forma aislada (aunque hoy no hay tests).
- **Barrels vacíos mantenidos a propósito**: parecen un placeholder para una futura migración a imports vía barrel que nunca se concretó; CLAUDE.md advierte explícitamente no asumir que están poblados.
- **Rachas de jugador que "saltan" partidos sin participación** (`rachasAvanzadasStats.js`): el jugador solo corta racha si jugó y no convirtió; si no jugó, el partido se ignora y la racha sigue. Es una decisión de diseño razonable (no penalizar ausencias) pero genera períodos de calendario largos para una racha de pocos partidos, sin indicarlo visualmente — fue señalado como punto a revisar en esta misma conversación.
- **Commits en español, estilo Conventional Commits (`feat: ...`)**: convención sostenida en todo el historial reciente.

---

## 9. Estado actual

### Terminado / funcional
- Autenticación (login/registro/logout) y aislamiento de datos por usuario.
- CRUD completo de partidos, jugadores, formaciones y club.
- Todas las 27 páginas de estadísticas listadas en la sección 3 están implementadas y enrutadas.
- Sistema de colores por club, modo oscuro, diseño responsive.
- Sistema de rachas (actuales y avanzadas), versus, récord personal, palmarés, villanos, expulsiones.

### A medias / en progreso (cambios sin commitear)
- **`src/utils/goleadoresHistoricoStats.js`** y **`src/components/MejoresAniosTable.jsx`**: se está agregando una columna "Club" a la tabla de "Mejores Años" (goleadores y goles recibidos), con tracking de clubes por período (`Set` de clubes) y comparador de ordenamiento que ahora soporta valores string además de numéricos. Cambio no commiteado, no stageado — parece completo mirando el diff, pero no fue validado/commiteado por el usuario todavía.

### TODOs / bugs conocidos
- No hay comentarios `TODO`/`FIXME`/`XXX` reales en el código (verificado por grep; los únicos matches son falsos positivos de la palabra española "TODOS" en nombres de constantes de filtro).
- No hay test runner ni tests — cualquier regresión depende de revisión manual.
- Posible inconsistencia de UX (no un bug de código, señalado en esta conversación): las rachas de jugador (`JugadoresRachaGolTable`/`rachasAvanzadasStats.js`) no distinguen visualmente entre "racha continua" y "racha con partidos salteados por ausencia", lo que puede confundir al lector sobre qué tan "caliente" está un jugador. Mismo efecto se replica al filtrar por condición (Local/Visitante) en `RachasAvanzadasSection.jsx`.
- Tablas de rachas con tope fijo de 15 filas sin indicar si hay más rachas calificadas fuera del corte.

---

## 10. Últimos cambios

### Últimos 15 commits (`git log --oneline -15`, branch `main`, al día con `origin/main`)
```
328bd95 feat: agregar lógica para contar partidos por club en estadísticas de goleadores y ajustar mensajes en secciones de rachas
63eeed1 feat: agregar lógica y visualización de diferencias de puntos en tablas y componentes relacionados
20f3412 feat: refactor componentes de visualización en Capitanes y Clubes, mejorar estilos y lógica de presentación
e846acc feat: agregar sección de Rachas Actuales y componentes relacionados, mejorar navegación en Navbar
d6c9538 feat: agregar página de Rivales Frecuentes y componentes relacionados, mejorar visualización en tablas y lógica de presentación
2159ad5 feat: actualizar documentación y mejorar componentes de visualización en Capitanes y Estadísticas
51a81f3 feat: agregar lógica de badge en Accordion, mejorar visualización en Capitanes y Clubes, ajustar estilos en tablas
6581bf2 feat: agregar página de Tabla Resumen y componentes relacionados, mejorar lógica de visualización en Capitanes y Goleadores
1b73368 feat: Enhance player streak table with duration and period cells, add club comparison feature
0116b30 feat: enhance club representation with color coding and active club highlighting
8e0816f feat: agregar lógica de ordenamiento en tablas de Capitanes y Clubes, mejorar estilos de visualización
0212177 feat: enhance components with new features and styling
ac5d4ff feat: agregar lógica de club activo en tablas de goleadores y asistencias, mejorar estilos en RachasSequiaPage
ea63805 feat: mejorar la lógica y estilos en RachaCategoriaList y RachasAvanzadasSection, incluyendo nuevas funciones de filtrado
d1ac3d6 feat: agregar categoría a RachaCategoriaList para mejorar la lógica de visualización
```

### Diff sin commitear (working tree, nada en stage)

**`src/utils/goleadoresHistoricoStats.js`** — agrega tracking de clubes por período:
```diff
     if (!entry) {
-      entry = { goles: 0, pj: 0 }
+      entry = { goles: 0, pj: 0, club: new Set() }
       byPeriodo.set(periodo, entry)
     }
     entry.goles += goles
     entry.pj += 1
+    if (match.club) entry.club.add(match.club)
   }

   return [...byPeriodo.entries()]
-    .map(([periodo, { goles, pj }]) => ({ periodo, goles, pj, promedio: pj > 0 ? goles / pj : 0 }))
+    .map(([periodo, { goles, pj, club }]) => ({
+      periodo, goles, pj,
+      club: [...club].sort((a, b) => a.localeCompare(b)).join(', '),
+      promedio: pj > 0 ? goles / pj : 0,
+    }))
```
(Mismo patrón aplicado simétricamente en `buildGolesRecibidosPorAnio`.)

**`src/components/MejoresAniosTable.jsx`** — nueva columna "Club" + ordenamiento por string:
```diff
+import { buildClubColorMap } from '../utils/clubColors'
...
+  const clubColors = useMemo(
+    () => buildClubColorMap(rows.flatMap((row) => (row.club ? row.club.split(', ') : []))),
+    [rows]
+  )
...
       { key: 'periodo', label: 'Año', getValue: ... },
+      { key: 'club', label: 'Club', getValue: (row) => row.club ?? '' },
       { key: 'pj', label: 'PJ', getValue: ... },
...
-    return [...rows].sort((a, b) => factor * (columna.getValue(a) - columna.getValue(b)))
+    return [...rows].sort((a, b) => {
+      const valorA = columna.getValue(a)
+      const valorB = columna.getValue(b)
+      if (typeof valorA === 'string' || typeof valorB === 'string') {
+        return factor * String(valorA).localeCompare(String(valorB))
+      }
+      return factor * (valorA - valorB)
+    })
...
+                <td>
+                  {row.club
+                    ? row.club.split(', ').map((club, i) => (
+                        <span key={club}>
+                          {i > 0 && <span className="text-zinc-500 dark:text-zinc-400">, </span>}
+                          <span style={{ color: clubColors.get(club) }}>{club}</span>
+                        </span>
+                      ))
+                    : <span className="text-zinc-500 dark:text-zinc-400">—</span>}
+                </td>
```
También ajustó clases del header "Año" (alineación izquierda en vez de numérica) y fijó el color de la columna "Club" en vez de usar `valueColorClass` (que ahora es exclusivo de la columna de valor numérico, desplazada al índice 2).

`git status`:
```
Changes not staged for commit:
	modified:   src/components/MejoresAniosTable.jsx
	modified:   src/utils/goleadoresHistoricoStats.js
```
Nada en `git diff --staged` — todo en working tree.

---

## 11. Rutas declaradas (`src/App.jsx`)

| Path | Componente |
|---|---|
| `/` | redirect → `/login` |
| `/login` | `LoginPage` |
| `/register` | `RegisterPage` |
| `/formacion` | `FormacionPage` |
| `/registrar-partido` | `RegistrarPartidoPage` |
| `/partidos` | `PartidosPage` |
| `/versus` | `VersusPage` |
| `/rivales-frecuentes` | `RivalesFrecuentesPage` |
| `/next-match` | `NextMatchPage` |
| `/temporadas` | `TemporadasPage` |
| `/temporadas-tabla` | `TemporadasTablaPage` |
| `/clubes` | `ClubesPage` |
| `/ultimos-10` | `Ultimos10Page` |
| `/capitanes` | `CapitanesPage` |
| `/capitanes/resumen` | `CapitanesResumenPage` |
| `/capitanes/comparativa` | `CapitanesComparativaPage` |
| `/campeonatos` | `CampeonatosPage` |
| `/goleadores` | `GoleadoresPage` |
| `/asistencias` | `AsistenciasPage` |
| `/goleadores-campeonato` | `GoleadoresCampeonatoPage` |
| `/estadisticas-periodo` | `EstadisticasPeriodoPage` |
| `/rachas-sequia` | `RachasSequiaPage` |
| `/villanos` | `VillanosPage` |
| `/expulsiones` | `ExpulsionesPage` |
| `/palmares` | `PalmaresPage` |
| `/palmares/campeonatos` | `TitulosPage` |
| `/record` | `RecordPersonalPage` |
| `/goleadores-global` | `GoleadoresAsistenciasGlobalPage` |

Sin rutas anidadas, sin layout compartido (salvo wrapper raíz + `ToastContainer`), sin route guards explícitos.

---

*Fin del informe.*
