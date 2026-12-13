const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const press = (b, v) => b.setAttribute("aria-pressed", v),
  on = (b) => b.getAttribute("aria-pressed") === "true";
$("#soft").onclick = (e) => {
  const v = !on(e.target);
  press(e.target, v);
  document.documentElement.classList.toggle("soft", v);
};
const cs = $$(".c"),
  wires = $$(".wire");
cs.forEach(
  (c) =>
    (c.onclick = () => {
      press(c, !on(c));
      c.textContent = (on(c) ? "┤■├ " : "┤ ├ ") + c.textContent.trim().slice(4);
      let live = true;
      cs.forEach((x, i) => {
        live = live && on(x);
        wires[i + 1].classList.toggle("live", live);
      });
      wires[4].classList.toggle("live", live);
      $("#coil").classList.toggle("live", live);
      $("#status").textContent = live
        ? "Tech Stack, Software Engineering plus business strategy makes Product."
        : "Output is off.";
    }),
);
const S = {
  Programming: ["C", "C++", "Python", "JavaScript","Next.js"],
  Frameworks: [
    "Qt Core",
    "Qt Widgets",
    "Qt Quick",
    "QML",
    "React.js",
    "Node.js",
  ],
  Engineering: [
    "OOPs",
    "C++11",
    "STL",
    "RAII",
    "Modular architecture",
    "API and SDK development",
    "Dockers",
  ],
  "Build and tools": ["CMake", "qmake", "Git", "Qt Creator", "Visual Studio"],
  Communication: [
    "TCP/IP",
    "UDP",
    "RS232",
    "Modbus",
  ],
  "Platforms and testing": [
    "Linux",
    "Azure",
    "Docker",
    "Wireshark",
    "Debugging",
    "Unit and integration testing",
  ],
};
function show(k) {
  $("#list").innerHTML = (S[k] || Object.values(S).flat())
    .map((x) => "<li>" + x + "</li>")
    .join("");
  $$("#filters button").forEach((b) => press(b, b.textContent === k));
}
["All", ...Object.keys(S)].forEach((k) => {
  const b = document.createElement("button");
  b.textContent = k;
  b.onclick = () => show(k);
  $("#filters").append(b);
});
show("All");
$$(".t").forEach(
  (t) =>
    (t.onclick = () =>
      $$(".t").forEach((x) => {
        press(x, x === t);
        $("#" + x.dataset.j).hidden = x !== t;
      })),
);
$("#copy").onclick = async (e) => {
  try {
    await navigator.clipboard.writeText("Pranaymohature54@gmail.com");
    e.target.textContent = "Email copied";
  } catch {
    e.target.textContent = "Select the address below";
  }
};
const io = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (e.isIntersecting)
        $$("nav a").forEach((a) =>
          a.classList.toggle(
            "on",
            a.hash === "#" + e.target.id && !a.matches(".logo"),
          ),
        );
    }),
  { rootMargin: "-40% 0px -55%" },
);
$$("section").forEach((s) => io.observe(s));

const ICON = {
  C: "c",
  "C++": "cpp",
  "C++11": "cpp",
  Python: "python",
  JavaScript: "javascript",
  "Qt Core": "qt-core",
  "Qt Widgets": "qt-core",
  "Qt Quick": "qt-core",
  QML: "qt-core",
  "Qt Creator": "qt-core",
  qmake: "qt-core",
  "Qt/QML": "qt-core",
  "React.js": "react-js",
  "Node.js": "node-js",
  CMake: "cmake",
  Git: "git",
  Linux: "linux",
  Docker: "docker",
  Wireshark: "wireshark",
  Azure: "azure",
  "Visual Studio": "visual-studio",
};
function icons() {
  $$(".chips li").forEach((li, n) => {
    li.style.animationDelay = (n % 12) * 40 + "ms";
    const k = ICON[li.textContent.trim()];
    if (k !== undefined && !li.querySelector(".ic"))
      li.insertAdjacentHTML(
        "afterbegin",
        '<span class="ic i-' + k + '" aria-hidden="true"></span>',
      );
  });
}
icons();
new MutationObserver(icons).observe($("#list"), { childList: true });
const root = document.documentElement;
const sys = matchMedia("(prefers-color-scheme: light)");
if (!root.dataset.theme) root.dataset.theme = sys.matches ? "light" : "dark";
$("#theme").onclick = () =>
  (root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light");
const h = $("h1");
h.setAttribute("aria-label", h.textContent);
h.innerHTML = [...h.textContent]
  .map(
    (c, i) => '<span aria-hidden="true" style="--n:' + i + '">' + c + "</span>",
  )
  .join("");
const seen = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        seen.unobserve(e.target);
      }
    }),
  { threshold: 0.08 },
);
[
  ["section:not(#home)", ""],
  [".rung", "z"],
  [".about>div:first-child", "l"],
  [".photo", "r"],
  [".jobs>.tabs", "l"],
  [".jobs>div:last-child", "r"],
  ["details", "z"],
  [".edu>span", "l"],
  [".edu>div", "r"],
  ["#contact .btn,#copy", "z"],
].forEach(([q, c]) =>
  $$(q).forEach((el, i) => {
    el.classList.add("rv");
    if (c) el.classList.add(c);
    el.style.setProperty("--d", (i % 4) * 0.1 + "s");
    seen.observe(el);
  }),
);
addEventListener(
  "scroll",
  () =>
    ($("#bar").style.transform =
      "scaleX(" + scrollY / (root.scrollHeight - innerHeight || 1) + ")"),
  { passive: true },
);
const cur = $("#cur");
addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse") return;
  root.classList.add("dot");
  cur.style.transform = "translate(" + e.clientX + "px," + e.clientY + "px)";
  cur.classList.toggle("hov", !!e.target.closest("a,button,summary,li,.photo"));
});
root.addEventListener("mouseleave", () => root.classList.remove("dot"));
addEventListener("pointerdown", () => {
  cur.classList.remove("down");
  void cur.offsetWidth;
  cur.classList.add("down");
});
cur.addEventListener("animationend", () => cur.classList.remove("down"));
const view = $("#view"),
  open = (v) => {
    view.hidden = !v;
    document.body.style.overflow = v ? "hidden" : "";
    $(v ? "#close" : "#cv").focus();
  };
$("#cv").onclick = () => open(true);
$("#close").onclick = () => open(false);
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !view.hidden) open(false);
});
