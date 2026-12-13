(() => {
  // Edit your roles here
  const ROLES = [
    "Senior C++ Developer",
    "C++ / Qt Software Engineer",
    "Associate Product Manager",
    "Technical Product Manager",
  ];

  const box = document.createElement("div");
  box.id = "ow";
  box.innerHTML = `
    <button id="ow-btn" aria-label="I’m open for work" aria-expanded="false" aria-controls="ow-panel">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
        stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="3" y="8" width="16" height="12" rx="2" />
        <path d="M8 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h16" />
        <path d="M20 2v5M17.500 4.500h5" />
      </svg>
    </button>
    <span id="ow-hint" aria-hidden="true"><b>←</b>I’m open for…</span>
    <div id="ow-panel">
      <h3>I’m open for these roles</h3>
      <ul>${ROLES.map((r, i) => `<li style="--n:${i}">${r}</li>`).join("")}</ul>
      <div class="row">
        <a class="btn fill" href="mailto:Pranaymohature54@gmail.com?subject=Job%20opportunity">Hire me</a>
        <button id="ow-cv">View resume</button>
      </div>
    </div>`;
  document.body.append(box);

  const btn = box.querySelector("#ow-btn");
  let pinned = false; // true after a click, so the panel stays open
  let closeTimer;

  function setOpen(open) {
    clearTimeout(closeTimer);
    box.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", open);
    if (open) box.classList.remove("nudge");
  }
  function close() {
    pinned = false;
    setOpen(false);
  }

  // hover (mouse only)
  box.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") setOpen(true);
  });
  box.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse" && !pinned)
      closeTimer = setTimeout(() => setOpen(false), 300);
  });

  // click or tap
  btn.addEventListener("click", () => {
    pinned = !pinned;
    setOpen(pinned);
  });

  // keyboard, outside click and Escape
  box.addEventListener("focusin", (e) => {
    if (e.target.matches(":focus-visible")) setOpen(true);
  });
  box.addEventListener("focusout", (e) => {
    if (e.relatedTarget && !box.contains(e.relatedTarget)) close();
  });
  document.addEventListener("pointerdown", (e) => {
    if (!box.contains(e.target)) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });

  box.querySelector("#ow-cv").addEventListener("click", () => {
    close();
    document.querySelector("#cv").click();
  });

  // show the "I'm open for" arrow every few seconds
  function nudge() {
    if (box.classList.contains("open") || document.hidden) return;
    box.classList.add("nudge");
    setTimeout(() => box.classList.remove("nudge"), 3000);
  }
  setTimeout(nudge, 1500);
  setInterval(nudge, 7000);
})();
