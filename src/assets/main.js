// Amélioration progressive : sans JS, les codes restent lisibles, tous les services
// affichés et les liens /go/ fonctionnent.

let currentFilter = "";

// Boutons "Copier" (masqués sans Clipboard API)
if (navigator.clipboard) {
  document.querySelectorAll(".copy-button").forEach((button) => {
    const label = button.querySelector(".copy-button__label");
    const initial = label.textContent;
    let timer;
    button.hidden = false;
    const status = document.querySelector(".copy-status");
    button.addEventListener("click", async () => {
      // Presse-papiers refusé (permission, page sans focus) : on le dit au lieu de rester muet
      const copied = await navigator.clipboard.writeText(button.dataset.copy).then(() => true, () => false);
      button.classList.toggle("is-copied", copied);
      label.textContent = !copied ? "Copie refusée" : initial === "Copier" ? "Copié" : "Code copié";
      status.textContent = copied ? "Code copié" : "Copie refusée";
      clearTimeout(timer);
      timer = setTimeout(() => {
        button.classList.remove("is-copied");
        label.textContent = initial;
        status.textContent = "";
      }, 2000);
    });
  });
}

// Bouton clair/sombre : part du thème affiché (choix enregistré, sinon réglage du système)
const themeButton = document.querySelector(".theme-toggle");
if (themeButton && CSS.supports("color", "light-dark(#000, #fff)")) {
  const root = document.documentElement;
  const isDark = () => (root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches);
  const label = () => themeButton.setAttribute("aria-label", isDark() ? "Passer au thème clair" : "Passer au thème sombre");
  label();
  themeButton.hidden = false;
  themeButton.addEventListener("click", () => {
    root.dataset.theme = isDark() ? "light" : "dark";
    try {
      localStorage.setItem("theme", root.dataset.theme);
    } catch {
      // stockage local indisponible : le choix vaut pour cette page
    }
    label();
  });
}

const plural = (n) => `${n} service${n > 1 ? "s" : ""}`;

// Filtres par catégorie et par texte
const filters = document.querySelector(".filters");
if (filters) {
  const chips = filters.querySelectorAll(".chip");
  const cards = document.querySelectorAll(".card");
  const input = filters.querySelector(".filters__search");
  const count = filters.querySelector(".filters__count");
  const apply = () => {
    const term = input.value.trim().toLowerCase();
    let shown = 0;
    cards.forEach((card) => {
      card.hidden =
        (currentFilter !== "" && card.dataset.category !== currentFilter) || !`${card.querySelector("h2").textContent} ${card.dataset.category}`.toLowerCase().includes(term);
      if (!card.hidden) shown++;
    });
    count.textContent = shown === cards.length ? "" : plural(shown);
  };
  input.addEventListener("input", apply);
  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      currentFilter = chip.dataset.filter;
      chips.forEach((other) => other.setAttribute("aria-pressed", String(other === chip)));
      apply();
    });
  });
}

// Recherche rapide (bouton « Rechercher » ou Ctrl/Cmd+K) vers la page d'un service
const search = document.querySelector("dialog.search");
const openButton = document.querySelector(".search-open");
if (search?.showModal && openButton) {
  const input = search.querySelector(".search__input");
  const items = [...search.querySelectorAll("li")];
  const count = search.querySelector(".search__count");
  const apply = () => {
    const term = input.value.trim().toLowerCase();
    items.forEach((item) => (item.hidden = !item.dataset.search.includes(term)));
    count.textContent = plural(items.filter((item) => !item.hidden).length);
  };
  const open = () => {
    input.value = "";
    apply();
    search.showModal();
  };
  openButton.hidden = false;
  openButton.addEventListener("click", open);
  search.querySelector(".search__close").addEventListener("click", () => search.close());
  // Clic sur le fond (hors du contenu) : fermeture
  search.addEventListener("click", (event) => event.target === search && search.close());
  input.addEventListener("input", apply);
  input.addEventListener("keydown", (event) => {
    const first = items.find((item) => !item.hidden);
    if (event.key === "Enter" && first) location.href = first.querySelector("a").href;
  });
  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      search.open ? search.close() : open();
    }
  });
}
