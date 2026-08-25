# saxony-mapping

Interactive web map of the **13 districts of the Free State of Saxony** (Freistaat
Sachsen), Germany — three urban districts (kreisfreie Städte) and ten rural
districts (Landkreise). Click a district on the map or in the sidebar to see its
seat, population, area and density.

<img src="docs/screenshot.png" alt="Saxony Mapping app" width="720" />

## Tech stack

- [Vite](https://vitejs.dev/) + TypeScript
- [Leaflet](https://leafletjs.com/) with OpenStreetMap tiles
- [Vitest](https://vitest.dev/) for tests, ESLint (flat config) for linting

## Getting started

```bash
npm install      # install dependencies
npm run dev      # start the dev server at http://localhost:5173
```

Other scripts:

```bash
npm run build      # type-check and produce a production build in dist/
npm run preview    # preview the production build
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
npm test           # run the Vitest suite
```

## Data

District boundaries live in [`public/saxony-districts.geojson`](public/saxony-districts.geojson),
derived from the official BKG VG2500 administrative boundaries (© GeoBasis-DE / BKG,
[dl-de/by-2-0](https://www.govdata.de/dl-de/by-2-0)) and simplified for a regional
overview. District facts (seat, population, area) are in
[`src/data/districts.ts`](src/data/districts.ts). Population figures are 2022 values
from the Statistisches Landesamt des Freistaates Sachsen.

## Project layout

```
public/saxony-districts.geojson  district boundaries (GeoJSON)
src/data/districts.ts            district metadata + lookup
src/lib/format.ts                formatting + aggregation helpers
src/components/map.ts            Leaflet map setup and interaction
src/main.ts                      app shell, sidebar and detail panel
test/                            Vitest unit tests
```

## Cloud Agent environment

`.cursor/environment.json` installs dependencies with `npm install` and runs the
Vite dev server in a `dev` terminal, so a Cloud Agent boots straight into a running
app on port 5173.
