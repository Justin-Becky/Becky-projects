// Verrous de date pour tout le site, toujours à l'heure du Québec,
// peu importe le fuseau du téléphone.
//
// Mode aperçu (Justin seulement) :
// ?apercu=2026-12-20T09:00&cle=TA-CLE : simule cette date (l'heure avance normalement)
// ?apercu=off : revient à la date réelle
// La clé n'est jamais écrite en clair : seule son empreinte SHA-256 est ici.
// Pour changer de clé, voir README.md.

export const TIME_ZONE = "America/Toronto";
const NEW_FOR_MS = 3 * 864e5;
const STORE = "becky-apercu";
const KEY_HASH = "89a2bb480d51c766181d03333638fcdba82b1e1f3b0884e49c6629ba84bdf036";

let offsetMs = 0;

// Le stockage peut être bloqué (navigation privée) : on ne plante jamais pour ça
const store = {
  get: () => { try { return sessionStorage.getItem(STORE); } catch { return null; } },
  set: v => { try { sessionStorage.setItem(STORE, v); } catch { /* rien */ } },
  clear: () => { try { sessionStorage.removeItem(STORE); } catch { /* rien */ } }
};
let previewOn = false;

// Décalage (en ms) entre l'heure du Québec et UTC à un instant donné
function zoneOffset(ms) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    hourCycle: "h23",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit"
  }).formatToParts(new Date(ms));
  const v = Object.fromEntries(parts.map(p => [p.type, p.value]));
  const asUtc = Date.UTC(+v.year, +v.month - 1, +v.day, +v.hour, +v.minute, +v.second);
  return asUtc - Math.floor(ms / 1000) * 1000;
}

// "2026-12-24T18:00" (heure du Québec) vers un objet Date
export function quebecDate(str) {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(str);
  if (!m) throw new Error(`Date invalide : ${str}`);
  const guess = Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0));
  let ms = guess - zoneOffset(guess);
  // Deuxième passe pour les jours de changement d'heure
  ms = guess - zoneOffset(ms);
  return new Date(ms);
}

export function now() {
  return new Date(Date.now() + offsetMs);
}

export function isPreview() {
  return previewOn;
}

export function isUnlocked(unlockAt) {
  return !unlockAt || now() >= quebecDate(unlockAt);
}

// "locked", "new" (débloqué depuis moins de 3 jours) ou "open"
export function stateOf(unlockAt) {
  if (!unlockAt) return "open";
  const t = quebecDate(unlockAt);
  const n = now();
  if (n < t) return "locked";
  return n - t < NEW_FOR_MS ? "new" : "open";
}

export function formatDate(unlockAt, withTime = true) {
  const opts = { timeZone: TIME_ZONE, day: "numeric", month: "long" };
  if (withTime) Object.assign(opts, { hour: "numeric", minute: "2-digit" });
  return quebecDate(unlockAt).toLocaleString("fr-CA", opts);
}

export function countdown(unlockAt) {
  const ms = Math.max(0, quebecDate(unlockAt) - now());
  return {
    done: ms === 0,
    days: Math.floor(ms / 864e5),
    hours: Math.floor(ms / 36e5) % 24,
    minutes: Math.floor(ms / 6e4) % 60,
    seconds: Math.floor(ms / 1e3) % 60
  };
}

async function sha256(text) {
  if (!crypto.subtle) return "";
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}

// À appeler une fois au chargement de chaque page, avant d'afficher les verrous
export async function initPreview() {
  const url = new URL(location.href);
  const asked = url.searchParams.get("apercu");
  if (asked === "off") {
    store.clear();
  } else if (asked) {
    const ok = (await sha256(url.searchParams.get("cle") || "")) === KEY_HASH;
    if (ok) {
      const target = quebecDate(asked).getTime();
      store.set(String(target - Date.now()));
    }
  }
  if (asked) {
    // On retire les paramètres de l'adresse pour ne pas laisser la clé visible
    url.searchParams.delete("apercu");
    url.searchParams.delete("cle");
    history.replaceState(history.state, "", url);
  }
  const saved = store.get();
  previewOn = saved !== null;
  offsetMs = previewOn ? Number(saved) || 0 : 0;
  if (previewOn) showFlag();
}

function showFlag() {
  const flag = document.createElement("div");
  flag.className = "preview-flag";
  const label = document.createElement("span");
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = "Date réelle";
  btn.addEventListener("click", () => {
    store.clear();
    location.reload();
  });
  flag.append(label, btn);
  const paint = () => {
    label.textContent = "Aperçu : " + now().toLocaleString("fr-CA", {
      timeZone: TIME_ZONE, day: "numeric", month: "short", hour: "numeric", minute: "2-digit"
    });
  };
  paint();
  setInterval(paint, 15000);
  document.body.append(flag);
}
