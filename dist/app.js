const CATS = [["all", "Vše"], ["zaklad", "Základ"], ["ochrana", "Ochrana"], ["duely", "Duely"], ["svety", "Světy"], ["obchod", "Obchod"]];
const TABS = [["library", "Knihovna"], ["license", "Licence"], ["settings", "Nastavení"]];

const ui = {
  tab: "library",
  selected: "core",
  query: "",
  category: "all",
  key: "",
  notice: "",
  busy: false,
  state: { settings: { installDir: "", licenses: {} }, installed: [] },
};

const $ = (selector) => document.querySelector(selector);
const invoke = (cmd, args) => window.__TAURI__.core.invoke(cmd, args);
const esc = (value) => String(value ?? "").replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const licenses = () => ui.state.settings.licenses;
const mask = (key) => `${key.slice(0, 4)}…${key.slice(-4)}`;

function status(slug) {
  if (ui.state.installed.includes(slug)) return "ve složce";
  return licenses()[slug] ? "licencováno" : "bez licence";
}

function modList() {
  const q = ui.query.trim().toLowerCase();
  const items = PLUGINS.filter((p) => (ui.category === "all" || p.category === ui.category) && (p.name.toLowerCase().includes(q) || p.slug.includes(q)));
  return items.map((p) => `<button type="button" data-slug="${p.slug}" aria-current="${p.slug === ui.selected}"><strong>${esc(p.name)}</strong><span>${esc(p.version)} · ${status(p.slug)}</span></button>`).join("") || `<p class="pad muted">Nic neodpovídá hledání.</p>`;
}

function renderLibrary() {
  const p = PLUGINS.find((item) => item.slug === ui.selected);
  const actions = licenses()[p.slug]
    ? `<button type="button" class="primary" data-action="download" ${ui.busy ? "disabled" : ""}>${ui.busy ? "Pracuji…" : "Stáhnout jar"}</button>
       <button type="button" class="ghost" data-action="remove">Odebrat licenci</button>`
    : `<button type="button" class="primary" data-tab="license">Uplatnit klíč</button>`;
  return `<aside class="list">
      <div class="filters">
        <input class="search" id="q" placeholder="Hledat v knihovně" value="${esc(ui.query)}" />
        ${CATS.map(([id, label]) => `<button type="button" class="chip" data-cat="${id}" aria-pressed="${ui.category === id}">${label}</button>`).join("")}
      </div>
      <div class="mods">${modList()}</div>
    </aside>
    <section class="detail">
      <img class="banner" src="./banners/hero.jpg" alt="" />
      <div class="pad">
        <p class="muted">${p.slug}</p>
        <h2>${esc(p.name)}</h2>
        <p>${esc(p.tagline)}</p>
        <div class="meta"><span>${p.version}</span><span>${p.size}</span><span>${status(p.slug)}</span></div>
        <p>${esc(p.description)}</p>
        ${p.requires.length ? `<p class="muted">Vyžaduje: ${p.requires.join(", ")}</p>` : ""}
        <div class="actions">${actions}</div>
      </div>
    </section>`;
}

function renderLicense() {
  const rows = Object.entries(licenses())
    .map(([slug, license]) => `<div class="row-line"><span class="muted">${esc(slug)}</span><strong>${esc(license.owner || "Platná")} · ${esc(mask(license.key))}</strong></div>`)
    .join("");
  return `<section class="panel">
      <h2>Licence</h2>
      <label for="key">Klíč</label>
      <div class="field"><input id="key" spellcheck="false" value="${esc(ui.key)}" /></div>
      <div class="actions"><button type="button" class="primary" data-action="redeem" ${ui.busy ? "disabled" : ""}>${ui.busy ? "Ověřuji…" : "Uplatnit klíč"}</button></div>
      <div class="license-card">${rows || `<p class="muted">Zatím žádná licence.</p>`}</div>
    </section>`;
}

function renderSettings() {
  return `<section class="panel">
      <h2>Nastavení</h2>
      <label for="dir">Složka pluginů</label>
      <div class="row">
        <input id="dir" spellcheck="false" value="${esc(ui.state.settings.installDir)}" />
        <button type="button" class="ghost" data-action="pick">Vybrat</button>
      </div>
    </section>`;
}

function render() {
  const views = { library: renderLibrary, license: renderLicense, settings: renderSettings };
  const count = Object.keys(licenses()).length;
  $("#app").innerHTML = `<div class="shell">
      <header class="top">
        <div class="brand">
          <img src="./banners/mark.jpg" alt="" />
          <div>
            <p class="kicker">LAUNCHER</p>
            <h1 class="word">STARLIGHT <span class="grad">PLUGINS</span></h1>
          </div>
        </div>
        <nav class="tabs">${TABS.map(([id, label]) => `<button type="button" data-tab="${id}" aria-current="${ui.tab === id}">${label}</button>`).join("")}</nav>
        <button class="license-chip" type="button" data-tab="license"><small>Licence</small>${count} / ${PLUGINS.length}</button>
      </header>
      ${ui.notice ? `<p class="notice" role="status">${esc(ui.notice)}</p>` : ""}
      <div class="main">${views[ui.tab]()}</div>
      <footer class="foot">
        <span>${count} licencováno · ${ui.state.installed.length} ve složce</span>
        <span>${esc(ui.state.settings.installDir)}</span>
      </footer>
    </div>`;
}

async function run(action) {
  if (ui.busy) return;
  ui.busy = true;
  ui.notice = "";
  render();
  try {
    if (action === "download") {
      ui.notice = `Uloženo: ${await invoke("download_plugin", { slug: ui.selected })}`;
      ui.state = await invoke("load_state");
    } else if (action === "redeem") {
      ui.state = await invoke("redeem_key", { key: ui.key });
      ui.notice = "Licence uplatněna.";
    } else if (action === "remove") {
      ui.state = await invoke("remove_license", { slug: ui.selected });
    } else if (action === "pick") {
      ui.state = await invoke("pick_folder");
    }
  } catch (error) {
    ui.notice = String(error);
  }
  ui.busy = false;
  render();
}

$("#app").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const { tab, cat, slug, action } = button.dataset;
  if (action) return void run(action);
  if (tab) {
    ui.tab = tab;
    ui.notice = "";
  }
  if (cat) ui.category = cat;
  if (slug) ui.selected = slug;
  render();
});

$("#app").addEventListener("input", (event) => {
  if (event.target.id === "key") ui.key = event.target.value;
  if (event.target.id === "q") {
    ui.query = event.target.value;
    $(".mods").innerHTML = modList();
  }
});

$("#app").addEventListener("change", async (event) => {
  if (event.target.id !== "dir") return;
  ui.state = await invoke("set_folder", { dir: event.target.value });
  render();
});

invoke("load_state")
  .then((state) => (ui.state = state))
  .catch((error) => (ui.notice = String(error)))
  .finally(render);
