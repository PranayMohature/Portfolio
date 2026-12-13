(() => {
  // menu button for phones
  const nav = document.querySelector("header nav");
  const menu = document.createElement("button");
  menu.id = "menu";
  menu.textContent = "☰";
  menu.setAttribute("aria-label", "Menu");
  menu.setAttribute("aria-expanded", "false");
  nav.append(menu);

  const set = (open) => {
    nav.classList.toggle("menu-open", open);
    menu.setAttribute("aria-expanded", open);
    menu.textContent = open ? "✕" : "☰";
  };
  menu.onclick = () => set(!nav.classList.contains("menu-open"));
  nav.addEventListener("click", (e) => {
    if (e.target.closest("a")) set(false);
  });
})();
