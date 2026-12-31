# STARLIGHT WORLDS launcher

Windows klient (Tauri 2) pro pluginy. Frontend je v `dist/`, Rust v `src-tauri/src/`. Build nepotřebuje lokální MSVC — pouští ho GitHub Actions a dá draft release.

## API

Základ bez lomítka na konci, nastaví se v Nastavení.

- `GET {api}/product` — pole objektů `slug`, `name`, `version`, `description` (nebo `{ "products": [...] }`)
- `GET {api}/key?key=` — JSON `{ "valid", "message", "owner" }`
- `GET {api}/download?slug=` — tělo je `{slug}.jar`, launcher posílá `X-License-Valid: true` a volitelně `X-License-Owner`

Slugy: `core`, `anticheat`, `anticheatplus`, `duels`, `duels-bedwars`, `duels-lobbyitems`, `duels-playercustomkits`, `duels-sumo`, `edit`, `holograms`, `worlds`, `storeplus`.

## Push

Kořen repa je tahle složka (`src-tauri` vedle `dist` a `.github`). Po pushi na `main` workflow `build` složí NSIS a přiloží ho k draft release.
