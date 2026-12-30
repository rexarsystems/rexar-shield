const say = chrome.i18n.getMessage, $ = (id) => document.getElementById(id);
document.documentElement.lang = chrome.i18n.getUILanguage();
document.documentElement.dir = say("@@bidi_dir");
for (const e of document.querySelectorAll("[data-say]")) e.textContent = say(e.dataset.say);

let open = [], tab, site;
const inside = (s) => site === s || site?.endsWith("." + s);

function show() {
  const allowed = open.some(inside);
  $("site").textContent = site ?? say("no_site");
  $("state").textContent = site ? say(allowed ? "ads_shown" : "ads_blocked") : "";
  $("switch").hidden = !site;
  $("switch").ariaChecked = String(!allowed);
  $("chosen").hidden = !open.length;
  $("open").replaceChildren(...open.map((s) => {
    const row = document.createElement("li"), name = document.createElement("bdi"), again = document.createElement("button");
    name.textContent = s;
    again.textContent = say("block_again");
    again.onclick = () => save(open.filter((o) => o !== s), inside(s));
    row.append(name, again);
    return row;
  }));
}

async function save(next, here) {
  open = next;
  show();
  await chrome.storage.local.set({ open });
  await chrome.runtime.sendMessage("choose");
  if (here) chrome.tabs.reload(tab.id);
}

$("switch").onclick = () => save(open.some(inside) ? open.filter((s) => !inside(s)) : [...open, site].sort(), true);

async function news() {
  const { updates = true, extension = "0" } = await chrome.storage.local.get(["updates", "extension"]);
  $("updates").checked = updates;
  $("update").hidden = !updates || extension.localeCompare(chrome.runtime.getManifest().version, "en", { numeric: true }) <= 0;
}
$("updates").onchange = async () => {
  await chrome.storage.local.set({ updates: $("updates").checked });
  await chrome.runtime.sendMessage("check");
  news();
};

(async () => {
  news();
  ({ open = [] } = await chrome.storage.local.get("open"));
  [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (/^https?:/.test(tab?.url)) site = new URL(tab.url).hostname.replace(/^www\./, "");
  show();
})();
