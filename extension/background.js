// Hands the lists that the Sadu programs wrote to the browser, which does the blocking itself.
// The extension never sees the pages or addresses that are visited.
const YOUTUBE = { id: "youtube", matches: ["https://www.youtube.com/*", "https://www.youtube-nocookie.com/*"], js: ["rules.js", "page.js"], runAt: "document_start", world: "MAIN", allFrames: true };
const CHOSEN = 1; // The number of the rule that holds the sites the user allows.

// Where newer lists and versions are. It is asked once a day, unless the user turns that off, and told nothing.
const NEWEST = "https://raw.githubusercontent.com/rexarsystems/rexar-shield/main/extension/";

async function get(address) {
  const answer = await fetch(address, { cache: "no-cache", credentials: "omit", referrerPolicy: "no-referrer" });
  if (!answer.ok) throw new Error(`${address}: ${answer.status}`);
  return answer.text();
}
const list = async (name, from) => (await get(`${from}lists/${name}.jsonl`)).trim().split("\n").map((line) => JSON.parse(line));

// The lists only name what to block and what to leave. Nothing in them can run.
async function load(from = "") {
  const [sites, addresses, allowed, [{ version }]] = await Promise.all(["sites", "addresses", "allowed", "version"].map((name) => list(name, from)));
  if (sites.length < 10_000) throw new Error("the list of sites is not whole");
  const rules = [];
  const add = (type, priority, condition) => rules.push({ id: CHOSEN + 1 + rules.length, priority, action: { type }, condition });

  add("block", 1, { requestDomains: sites.filter((s) => s.always).map((s) => s.site) });
  add("block", 1, { requestDomains: sites.filter((s) => !s.always).map((s) => s.site), domainType: "thirdParty" });
  for (const { address, when } of addresses) {
    const [kind] = (when ?? "").split(",").filter((w) => w && w !== "third-party");
    add("block", 1, { urlFilter: address, ...(kind && { resourceTypes: [kind] }), ...(when?.includes("third-party") && { domainType: "thirdParty" }) });
  }
  for (const { address, only_for, own_site } of allowed) {
    add("allow", 2, { urlFilter: address, ...(only_for && { initiatorDomains: only_for.split("|") }), ...(own_site && { domainType: "firstParty" }) });
  }

  const old = (await chrome.declarativeNetRequest.getDynamicRules()).map((r) => r.id).filter((id) => id !== CHOSEN);
  await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: old, addRules: rules });
  await chrome.storage.local.set({ lists: version });
}

const newer = (a, b) => a.localeCompare(b, "en", { numeric: true }) > 0;

// Newer lists are taken at once. A newer extension is only pointed out, as the browser must be given it by hand.
async function check() {
  const { updates = true, lists } = await chrome.storage.local.get(["updates", "lists"]);
  if (updates) {
    try {
      const [{ version }] = await list("version", NEWEST);
      if (newer(version, lists)) await load(NEWEST);
      await chrome.storage.local.set({ extension: JSON.parse(await get(NEWEST + "manifest.json")).version });
    } catch {
      // No connection, or an answer that is not whole. What is here keeps working, and tomorrow it asks again.
    }
  }
  await mark();
}

async function mark() {
  const { updates = true, extension = "0" } = await chrome.storage.local.get(["updates", "extension"]);
  const waiting = updates && newer(extension, chrome.runtime.getManifest().version);
  const icon = (size) => `icons/${waiting ? "update-" : ""}${size}.png`;
  await chrome.action.setIcon({ path: { 16: icon(16), 32: icon(32) } });
  await chrome.action.setTitle({ title: chrome.i18n.getMessage(waiting ? "update" : "name") });
}

async function daily() {
  if (!(await chrome.alarms.get("check"))) await chrome.alarms.create("check", { delayInMinutes: 1, periodInMinutes: 24 * 60 });
}

// Everything is open on the sites the user allows.
async function choose() {
  const { open = [] } = await chrome.storage.local.get("open");
  const rule = { id: CHOSEN, priority: 3, action: { type: "allowAllRequests" }, condition: { requestDomains: open, resourceTypes: ["main_frame"] } };
  await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: [CHOSEN], addRules: open.length ? [rule] : [] });

  const there = (await chrome.scripting.getRegisteredContentScripts()).length > 0;
  const wanted = !open.includes("youtube.com");
  if (wanted && !there) await chrome.scripting.registerContentScripts([YOUTUBE]);
  if (!wanted && there) await chrome.scripting.unregisterContentScripts();
}

chrome.runtime.onInstalled.addListener(async () => {
  await chrome.declarativeNetRequest.setExtensionActionOptions({ displayActionCountAsBadgeText: true });
  await chrome.action.setBadgeBackgroundColor({ color: "#2B5CAA" });
  await choose();
  await load();
  await mark();
  await daily();
});
chrome.runtime.onStartup.addListener(async () => { await mark(); await daily(); });
chrome.alarms.onAlarm.addListener(check);
chrome.runtime.onMessage.addListener((what, _, done) => { ({ choose, check })[what]().then(() => done(true), (e) => done(String(e))); return true; });
