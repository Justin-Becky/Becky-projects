// Cadeau intégré dans l'accueil (section « À la une »).
// L'accueil charge la page du cadeau dans une iframe avec ?integre=1.
// Un cadeau qui ouvre une fenêtre plein écran appelle pinToScreen() pour
// que cette fenêtre couvre tout l'écran et pas seulement l'iframe.

export const embedded = window.self !== window.top && new URLSearchParams(location.search).has("integre");

if (embedded) document.documentElement.classList.add("is-embed");

// L'accueil expose window.beckyEmbed (même site, donc accessible)
const host = () => {
  try { return embedded ? window.parent.beckyEmbed || null : null; } catch { return null; }
};

// Met l'iframe en plein écran le temps d'une fenêtre ; renvoie la fonction pour revenir
export function pinToScreen() {
  const h = host();
  if (!h) {
    document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = ""; };
  }
  h.fullscreen(window.frameElement, true);
  document.documentElement.style.overflow = "hidden";
  return () => {
    document.documentElement.style.overflow = "";
    h.fullscreen(window.frameElement, false);
  };
}

// Les messages s'affichent sur l'accueil, sinon ils seraient hors de l'écran
export function hostToast(message, ms) {
  const h = host();
  if (!h) return false;
  h.toast(message, ms);
  return true;
}
