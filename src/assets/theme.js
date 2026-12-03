// Thème choisi avec le bouton de l'en-tête (cf. main.js), posé avant le premier affichage pour éviter un flash
try {
  const theme = localStorage.getItem("theme");
  if (theme === "dark" || theme === "light") document.documentElement.dataset.theme = theme;
} catch {
  // stockage local indisponible : thème du système
}
