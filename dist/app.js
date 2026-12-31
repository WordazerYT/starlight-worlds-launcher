const PLUGINS = [
  { slug: "core", name: "Core", category: "zaklad", version: "3.4.1", size: "186 KB", tagline: "Jádro sítě, příkazy a sdílené API.", description: "Základ, bez kterého ostatní moduly nespustíš.", requires: [] },
  { slug: "anticheat", name: "AntiCheat", category: "ochrana", version: "2.9.0", size: "412 KB", tagline: "Detekce pohybu, dosahu a automatizace.", description: "Fly, speed, killaura, scaffold a tiché logy pro staff.", requires: ["core"] },
  { slug: "anticheatplus", name: "AntiCheat+", category: "ochrana", version: "1.6.2", size: "268 KB", tagline: "Heuristiky, replay a přísnější prahy.", description: "Vzory klikání a export pro staff review.", requires: ["core", "anticheat"] },
  { slug: "duels", name: "Duels", category: "duely", version: "4.1.0", size: "520 KB", tagline: "Fronta, arény a zápasy 1v1.", description: "Matchmaking, odpočet a statistiky.", requires: ["core"] },
  { slug: "duels-bedwars", name: "Duels Bedwars", category: "duely", version: "2.2.4", size: "340 KB", tagline: "Rychlé bedwars kolo pro dva.", description: "Jedna postel, jeden ostrov, krátký zápas.", requires: ["core", "duels"] },
  { slug: "duels-lobbyitems", name: "Duels Lobby Items", category: "duely", version: "1.3.0", size: "96 KB", tagline: "Předměty v lobby, které otevírají fronty.", description: "Hotbar místo příkazů.", requires: ["core", "duels"] },
  { slug: "duels-playercustomkits", name: "Duels Custom Kits", category: "duely", version: "1.8.1", size: "154 KB", tagline: "Hráč si složí vlastní kit před duelem.", description: "Limit slotů a zakázané předměty.", requires: ["core", "duels"] },
  { slug: "duels-sumo", name: "Duels Sumo", category: "duely", version: "1.4.7", size: "128 KB", tagline: "Sraz soupeře z platformy.", description: "První pád končí kolo. Série na tři.", requires: ["core", "duels"] },
  { slug: "edit", name: "Edit", category: "svety", version: "5.0.3", size: "610 KB", tagline: "Výběry, schémata a staff úpravy.", description: "Clipboard, rotace a brush podle ranku.", requires: ["core"] },
  { slug: "holograms", name: "Holograms", category: "svety", version: "2.0.5", size: "142 KB", tagline: "Plovoucí texty, animace, placeholdery.", description: "Leaderboardy nad spawnem.", requires: ["core"] },
  { slug: "worlds", name: "Worlds", category: "svety", version: "3.1.2", size: "288 KB", tagline: "Načítání, reset a pravidla světů.", description: "Šablony arén a pravidla světa.", requires: ["core"] },
  { slug: "storeplus", name: "Store+", category: "obchod", version: "2.7.0", size: "230 KB", tagline: "Kategorie, košík a doručení příkazem.", description: "In-game obchod a konzolové doručení.", requires: ["core"] },
];

const CATS = [
  ["all", "Vše"],
  ["zaklad", "Základ"],
  ["ochrana", "Ochrana"],
  ["duely", "Duely"],
  ["svety", "Světy"],
  ["obchod", "Obchod"],
];

const TABS = [
  ["library", "Knihovna"],
  ["shop", "Obchod"],
  ["license", "Licence"],
  ["settings", "Nastavení"],
];

const DEMO_KEY = "SLW-DEMO-STAR-GOLD";
const STORAGE_KEY = "slw-desktop-fallback";

const ui = {
  tab: "library",
  selected: "core",
  mobileDetail: false,
  query: "",
  category: "all",
  notice: "",
  busy: false,
  settings: {
    apiBase: "",
    installDir: "C:\\server\\plugins",
    licenseKey: "",
    owner: "",
    valid: false,
    message: "",
  },
  activated: [],
  installed: [],
  remote: {},
};

function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function hasTauri() {
  return Boolean(window.__TAURI__ && window.__TAURI__.core && window.__TAURI__.core.invoke);
}

function jarPath(slug) {
  const dir = ui.settings.installDir.replace(/[\\/]+$/, "");
  const sep = dir.includes("/") && !dir.includes("\\") ? "/" : "\\";
  return `${dir}${sep}${slug}.jar`;
}

function persistLocal() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      settings: ui.settings,
      installed: ui.installed,
      activated: ui.activated,
    }),
  );
}

function isActivated(slug) {
  return ui.activated.includes(slug);
}

async function invoke(cmd, args) {
  if (hasTauri()) return window.__TAURI__.core.invoke(cmd, args || {});
  return fallback(cmd, args || {});
}

function fallback(cmd, args) {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
  if (saved && cmd === "load_state") {
    ui.settings = { ...ui.settings, ...saved.settings };
    ui.installed = saved.installed || [];
    ui.activated = saved.activated || [];
  }
  if (cmd === "load_state") {
    return Promise.resolve({
      settings: ui.settings,
      installed: ui.installed,
      activated: ui.activated,
      catalog: PLUGINS.map((item) => ({
        slug: item.slug,
        name: item.name,
        version: item.version,
        description: item.description,
      })),
    });
  }
  if (cmd === "save_settings") {
    ui.settings = args.settings;
    persistLocal();
    return Promise.resolve();
  }
  if (cmd === "verify_key") {
    const trimmed = String(args.key || "").trim();
    if (!ui.settings.apiBase.trim()) {
      const ok = /^SLW-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/i.test(trimmed);
      const license = {
        valid: ok,
        message: ok ? "Licence je platná." : "Formát klíče je SLW-XXXX-XXXX-XXXX.",
        owner: ok ? "Starlight Preview" : "",
      };
      ui.settings.licenseKey = trimmed;
      ui.settings.valid = license.valid;
      ui.settings.message = license.message;
      ui.settings.owner = license.owner;
      if (!ok) ui.activated = [];
      persistLocal();
      return Promise.resolve(license);
    }
    return verifyRemote(trimmed);
  }
  if (cmd === "refresh_products") {
    if (!ui.settings.apiBase.trim()) {
      return Promise.resolve(
        PLUGINS.map((item) => ({
          slug: item.slug,
          name: item.name,
          version: item.version,
          description: item.description,
        })),
      );
    }
    return fetch(`${ui.settings.apiBase.replace(/\/$/, "")}/product`, {
      headers: { Accept: "application/json" },
    }).then(async (res) => {
      if (!res.ok) throw new Error(`Katalog selhal (${res.status}).`);
      const body = await res.json();
      const list = Array.isArray(body) ? body : body.products || [];
      if (!list.length) throw new Error("Server nevrátil seznam produktů.");
      return list;
    });
  }
  if (cmd === "download_plugin") {
    if (!ui.settings.valid) return Promise.reject(new Error("Nejdřív ověř licenci."));
    if (!isActivated(args.slug)) return Promise.reject(new Error("Modul není aktivovaný. Aktivuj ho v Obchodě."));
    if (!ui.settings.apiBase.trim()) {
      ui.installed = Array.from(new Set([...ui.installed, args.slug]));
      persistLocal();
      const blob = new Blob([`${args.slug}.jar`], { type: "application/java-archive" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${args.slug}.jar`;
      link.click();
      URL.revokeObjectURL(url);
      return Promise.resolve(jarPath(args.slug));
    }
    return downloadRemote(args.slug);
  }
  if (cmd === "pick_folder") return Promise.resolve(null);
  return Promise.resolve(null);
}

async function verifyRemote(key) {
  const base = ui.settings.apiBase.replace(/\/$/, "");
  const res = await fetch(`${base}/key?key=${encodeURIComponent(key)}`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`Ověření selhalo (${res.status}).`);
  const body = await res.json();
  const license = {
    valid: Boolean(body.valid),
    message: body.message || (body.valid ? "Licence je platná." : "Licence není platná."),
    owner: body.owner || "",
  };
  ui.settings.licenseKey = key;
  ui.settings.valid = license.valid;
  ui.settings.message = license.message;
  ui.settings.owner = license.owner;
  if (!license.valid) ui.activated = [];
  persistLocal();
  return license;
}

async function downloadRemote(slug) {
  const base = ui.settings.apiBase.replace(/\/$/, "");
  const headers = { "X-License-Valid": "true" };
  if (ui.settings.owner) headers["X-License-Owner"] = ui.settings.owner;
  const res = await fetch(`${base}/download?slug=${encodeURIComponent(slug)}`, { headers });
  if (!res.ok) throw new Error(`Stažení selhalo (${res.status}).`);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${slug}.jar`;
  link.click();
  URL.revokeObjectURL(url);
  ui.installed = Array.from(new Set([...ui.installed, slug]));
  persistLocal();
  return jarPath(slug);
}

function plugin(slug) {
  return PLUGINS.find((item) => item.slug === slug) || PLUGINS[0];
}

function viewOf(item) {
  const remote = ui.remote[item.slug] || {};
  return {
    ...item,
    name: remote.name || item.name,
    version: remote.version || item.version,
    description: remote.description || item.description,
  };
}

function filterList(source) {
  const q = ui.query.trim().toLowerCase();
  return source
    .filter((item) => {
      if (ui.category !== "all" && item.category !== ui.category) return false;
      if (!q) return true;
      return item.name.toLowerCase().includes(q) || item.slug.includes(q);
    })
    .map(viewOf);
}

function maskKey(key) {
  const value = String(key || "").trim();
  if (value.length < 8) return value || "—";
  return `${value.slice(0, 4)}…${value.slice(-4)}`;
}

function renderLibrary() {
  const owned = PLUGINS.filter((item) => isActivated(item.slug));
  const visible = filterList(owned);
  const current = viewOf(plugin(ui.selected));
  const inLibrary = isActivated(current.slug);
  const listClass = ui.mobileDetail ? "list hidden-mobile" : "list";
  const detailClass = ui.mobileDetail ? "detail" : "detail hidden-mobile";
  const canDownload = ui.settings.valid && inLibrary && !ui.busy;

  if (!owned.length) {
    return `<section class="panel">
      <h2>Knihovna</h2>
      <p class="muted">Zatím nemáš žádný aktivovaný modul. V Obchodě si je přidej a v Licence uplatni klíč.</p>
      <div class="actions">
        <button type="button" class="primary" data-tab="shop">Otevřít obchod</button>
        <button type="button" class="ghost" data-tab="license">Uplatnit licenci</button>
      </div>
    </section>`;
  }

  return `<aside class="${listClass}">
      <div class="filters">
        <input class="search" id="q" placeholder="Hledat v knihovně" value="${esc(ui.query)}" />
        ${CATS.map(
          ([id, label]) =>
            `<button type="button" class="chip" data-cat="${id}" aria-pressed="${ui.category === id}">${label}</button>`,
        ).join("")}
      </div>
      <div class="mods">
        ${
          visible.length
            ? visible
                .map((item) => {
                  const on = ui.installed.includes(item.slug);
                  return `<button type="button" data-slug="${item.slug}" aria-current="${item.slug === current.slug}"><strong>${esc(item.name)}</strong><span>${esc(item.version)} · ${on ? "ve složce" : "aktivovaný"}</span></button>`;
                })
                .join("")
            : `<p class="pad muted">Nic neodpovídá hledání.</p>`
        }
      </div>
    </aside>
    <section class="${detailClass}">
      <img class="banner" src="./banners/hero.jpg" alt="" />
      <div class="pad">
        <button type="button" class="ghost" id="back">Zpět do knihovny</button>
        <p class="muted">${esc(current.slug)}</p>
        <h2>${esc(current.name)}</h2>
        <p>${esc(current.tagline)}</p>
        <div class="meta"><span>${esc(current.version)}</span><span>${esc(current.size)}</span><span>aktivovaný</span></div>
        <p>${esc(current.description)}</p>
        <code class="path">${esc(jarPath(current.slug))}</code>
        ${
          !ui.settings.valid
            ? `<p class="muted">Stažení jar je dostupné až po platné licenci.</p>`
            : ""
        }
        <div class="actions">
          <button type="button" class="primary" id="download" ${canDownload ? "" : "disabled"}>${ui.busy ? "Stahuji…" : "Stáhnout jar"}</button>
          <button type="button" class="ghost" id="deactivate">Deaktivovat</button>
          <button type="button" class="ghost" data-tab="license">Zobrazit licenci</button>
        </div>
      </div>
    </section>`;
}

function renderShop() {
  const visible = filterList(PLUGINS);
  const current = viewOf(plugin(ui.selected));
  const active = isActivated(current.slug);
  const listClass = ui.mobileDetail ? "list hidden-mobile" : "list";
  const detailClass = ui.mobileDetail ? "detail" : "detail hidden-mobile";

  return `<aside class="${listClass}">
      <div class="filters">
        <input class="search" id="q" placeholder="Hledat v obchodě" value="${esc(ui.query)}" />
        ${CATS.map(
          ([id, label]) =>
            `<button type="button" class="chip" data-cat="${id}" aria-pressed="${ui.category === id}">${label}</button>`,
        ).join("")}
      </div>
      <div class="mods">
        ${
          visible.length
            ? visible
                .map((item) => {
                  const on = isActivated(item.slug);
                  return `<button type="button" data-slug="${item.slug}" aria-current="${item.slug === current.slug}"><strong>${esc(item.name)}</strong><span>${esc(item.version)} · ${on ? "aktivovaný" : "k aktivaci"}</span></button>`;
                })
                .join("")
            : `<p class="pad muted">Nic neodpovídá hledání.</p>`
        }
      </div>
    </aside>
    <section class="${detailClass}">
      <img class="banner" src="./banners/hero.jpg" alt="" />
      <div class="pad">
        <button type="button" class="ghost" id="back">Zpět do obchodu</button>
        <p class="muted">${esc(current.slug)}</p>
        <h2>${esc(current.name)}</h2>
        <p>${esc(current.tagline)}</p>
        <div class="meta"><span>${esc(current.version)}</span><span>${esc(current.size)}</span><span>${active ? "aktivovaný" : "katalog"}</span></div>
        <p>${esc(current.description)}</p>
        ${
          !ui.settings.valid
            ? `<p class="muted">Nejdřív uplatni licenci, pak můžeš modul aktivovat do knihovny.</p>`
            : ""
        }
        <div class="actions">
          ${
            active
              ? `<button type="button" class="ghost" id="deactivate">Deaktivovat</button>
                 <button type="button" class="primary" data-tab="library">Otevřít v knihovně</button>`
              : `<button type="button" class="primary" id="activate" ${ui.settings.valid ? "" : "disabled"}>Aktivovat</button>
                 <button type="button" class="ghost" data-tab="license">Uplatnit licenci</button>`
          }
        </div>
      </div>
    </section>`;
}

function renderLicense() {
  const status = ui.settings.valid ? "Platná" : "Neplatná / neověřeno";
  return `<section class="panel">
      <h2>Licence</h2>
      <p class="muted">Tady uplatníš klíč a uvidíš stav licence. Stažení jar v Knihovně běží jen s platnou licencí.</p>
      <label for="key">Klíč</label>
      <div class="field"><input id="key" spellcheck="false" value="${esc(ui.settings.licenseKey)}" placeholder="SLW-XXXX-XXXX-XXXX" /></div>
      <div class="actions">
        <button type="button" class="primary" id="verify">Uplatnit klíč</button>
        <button type="button" class="ghost" id="demo">Ukázkový klíč</button>
      </div>
      <div class="license-card">
        <div class="row-line"><span class="muted">Stav</span><strong>${esc(status)}</strong></div>
        <div class="row-line"><span class="muted">Majitel</span><strong>${esc(ui.settings.owner || "—")}</strong></div>
        <div class="row-line"><span class="muted">Klíč</span><strong>${esc(maskKey(ui.settings.licenseKey))}</strong></div>
        <div class="row-line"><span class="muted">Zpráva</span><strong>${esc(ui.settings.message || "Zatím neověřeno.")}</strong></div>
        <div class="row-line"><span class="muted">Aktivované moduly</span><strong>${ui.activated.length} / ${PLUGINS.length}</strong></div>
      </div>
      ${
        ui.settings.valid
          ? `<div class="actions"><button type="button" class="primary" data-tab="shop">Přejít do obchodu</button></div>`
          : ""
      }
    </section>`;
}

function renderSettings() {
  return `<section class="panel">
      <h2>Nastavení</h2>
      <label for="api">Adresa API</label>
      <div class="field"><input id="api" spellcheck="false" value="${esc(ui.settings.apiBase)}" placeholder="https://api.tvoje-domena.cz" /></div>
      <label for="dir">Složka pluginů</label>
      <div class="row">
        <input id="dir" spellcheck="false" value="${esc(ui.settings.installDir)}" />
        <button type="button" class="ghost" id="pick">Vybrat</button>
      </div>
      <p class="muted">GET /product, GET /key?key=, GET /download?slug= s hlavičkou X-License-Valid: true a volitelně X-License-Owner. Soubor je slug.jar.</p>
    </section>`;
}

function render() {
  if (ui.tab === "library" && ui.activated.length && !isActivated(ui.selected)) {
    ui.selected = ui.activated[0];
  }
  const owner = ui.settings.valid ? esc(ui.settings.owner || "Platná") : "Neověřeno";
  const root = document.querySelector("#app");
  root.innerHTML = `
    <div class="shell">
      <header class="top">
        <div class="brand">
          <img src="./banners/mark.jpg" alt="" />
          <div>
            <p class="kicker">LAUNCHER</p>
            <h1 class="word">STARLIGHT <span class="grad">WORLDS</span></h1>
          </div>
        </div>
        <nav class="tabs">
          ${TABS.map(
            ([id, label]) =>
              `<button type="button" data-tab="${id}" aria-current="${ui.tab === id}">${label}</button>`,
          ).join("")}
        </nav>
        <button class="license-chip" type="button" data-tab="license"><small>Licence</small>${owner}</button>
      </header>
      ${ui.notice ? `<p class="notice" role="status">${esc(ui.notice)}</p>` : ""}
      <div class="main">
        ${ui.tab === "library" ? renderLibrary() : ""}
        ${ui.tab === "shop" ? renderShop() : ""}
        ${ui.tab === "license" ? renderLicense() : ""}
        ${ui.tab === "settings" ? renderSettings() : ""}
      </div>
      <footer class="foot">
        <span>${ui.activated.length} aktivováno · ${ui.installed.length} ve složce</span>
        <span>${esc(ui.settings.installDir)}</span>
      </footer>
    </div>`;

  bindEvents();
}

function bindEvents() {
  const root = document.querySelector("#app");
  root.querySelectorAll("[data-tab]").forEach((node) => {
    node.addEventListener("click", () => {
      ui.tab = node.getAttribute("data-tab");
      ui.mobileDetail = false;
      ui.notice = "";
      render();
    });
  });
  root.querySelectorAll("[data-cat]").forEach((node) => {
    node.addEventListener("click", () => {
      ui.category = node.getAttribute("data-cat");
      render();
    });
  });
  root.querySelectorAll("[data-slug]").forEach((node) => {
    node.addEventListener("click", () => {
      ui.selected = node.getAttribute("data-slug");
      ui.mobileDetail = true;
      render();
    });
  });
  const query = root.querySelector("#q");
  if (query) {
    query.addEventListener("input", () => {
      ui.query = query.value;
      const pos = query.selectionStart;
      render();
      const next = document.querySelector("#q");
      if (next) {
        next.focus();
        next.setSelectionRange(pos, pos);
      }
    });
  }
  const back = root.querySelector("#back");
  if (back) {
    back.addEventListener("click", () => {
      ui.mobileDetail = false;
      render();
    });
  }
  const download = root.querySelector("#download");
  if (download) download.addEventListener("click", () => void onDownload(ui.selected));
  const activate = root.querySelector("#activate");
  if (activate) {
    activate.addEventListener("click", () => {
      if (!ui.settings.valid) {
        ui.notice = "Nejdřív uplatni licenci.";
        ui.tab = "license";
        render();
        return;
      }
      if (!isActivated(ui.selected)) {
        ui.activated = [...ui.activated, ui.selected];
        persistLocal();
        ui.notice = `${plugin(ui.selected).name} je v knihovně.`;
      }
      render();
    });
  }
  const deactivate = root.querySelector("#deactivate");
  if (deactivate) {
    deactivate.addEventListener("click", () => {
      ui.activated = ui.activated.filter((slug) => slug !== ui.selected);
      persistLocal();
      ui.notice = `${plugin(ui.selected).name} je deaktivovaný.`;
      if (ui.tab === "library" && ui.activated.length) {
        ui.selected = ui.activated[0];
        ui.mobileDetail = false;
      }
      render();
    });
  }
  const verify = root.querySelector("#verify");
  if (verify) verify.addEventListener("click", () => void onVerify(root.querySelector("#key").value));
  const demo = root.querySelector("#demo");
  if (demo) {
    demo.addEventListener("click", () => {
      ui.settings.licenseKey = DEMO_KEY;
      render();
    });
  }
  const api = root.querySelector("#api");
  const dir = root.querySelector("#dir");
  if (api && dir) {
    const save = () => {
      ui.settings.apiBase = api.value;
      ui.settings.installDir = dir.value;
      void invoke("save_settings", { settings: ui.settings }).catch((error) => {
        ui.notice = error.message || String(error);
        render();
      });
    };
    api.addEventListener("change", save);
    dir.addEventListener("change", save);
  }
  const pick = root.querySelector("#pick");
  if (pick) pick.addEventListener("click", () => void onPick());
}

async function boot() {
  try {
    const state = await invoke("load_state");
    ui.settings = { ...ui.settings, ...state.settings };
    ui.installed = state.installed || [];
    ui.activated = state.activated || [];
    for (const item of state.catalog || []) ui.remote[item.slug] = item;
  } catch (error) {
    ui.notice = error.message || String(error);
  }
  render();
}

async function onVerify(key) {
  ui.busy = true;
  render();
  try {
    const license = await invoke("verify_key", { key });
    ui.settings.valid = license.valid;
    ui.settings.message = license.message;
    ui.settings.owner = license.owner;
    ui.settings.licenseKey = key.trim();
    ui.notice = license.message;
    if (!license.valid) ui.activated = [];
    persistLocal();
  } catch (error) {
    ui.notice = error.message || String(error);
  } finally {
    ui.busy = false;
    render();
  }
}

async function onDownload(slug) {
  ui.busy = true;
  ui.notice = "";
  render();
  try {
    const path = await invoke("download_plugin", { slug });
    if (!ui.installed.includes(slug)) ui.installed.push(slug);
    persistLocal();
    ui.notice = `Uloženo: ${path}`;
  } catch (error) {
    ui.notice = error.message || String(error);
  } finally {
    ui.busy = false;
    render();
  }
}

async function onPick() {
  try {
    const folder = await invoke("pick_folder");
    if (folder) {
      ui.settings.installDir = folder;
      persistLocal();
      ui.notice = folder;
    }
  } catch (error) {
    ui.notice = error.message || String(error);
  }
  render();
}

boot();
