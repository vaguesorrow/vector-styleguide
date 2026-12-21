const palette = getComputedStyle(document.documentElement);
const status = document.querySelector(".copy-status");

function selectValue(value) {
  const selection = window.getSelection();
  const range = document.createRange();
  range.selectNodeContents(value);
  selection.removeAllRanges();
  selection.addRange(range);
}

document.querySelectorAll(".hex[data-token]").forEach((value) => {
  const button = value.nextElementSibling;
  let reset;

  function labelButton(hex) {
    button.textContent = "Копировать";
    button.setAttribute("aria-label", `Копировать ${hex}`);
    delete button.dataset.copied;
  }

  function readHex() {
    return palette.getPropertyValue(value.dataset.token).trim().toUpperCase();
  }

  value.textContent = readHex();
  labelButton(value.textContent);
  button.hidden = false;

  button.addEventListener("click", async () => {
    const hex = readHex();
    value.textContent = hex;
    clearTimeout(reset);

    try {
      await navigator.clipboard.writeText(hex);
      button.textContent = "Скопировано";
      button.setAttribute("aria-label", `Скопировано ${hex}`);
      button.dataset.copied = "";
      status.textContent = `Скопировано ${hex}.`;
    } catch {
      selectValue(value);
      button.textContent = "HEX выделен";
      button.setAttribute("aria-label", `Выделено значение ${hex}`);
      status.textContent = `Значение ${hex} выделено. Скопируйте его вручную.`;
    }

    reset = setTimeout(() => labelButton(hex), 3000);
  });
});

const contents = document.querySelector(".contents");
const toggle = contents.querySelector(".contents-toggle");
const links = [...contents.querySelectorAll("nav a")];
const sections = links.map((link) => document.getElementById(link.hash.slice(1)));
let updating = false;

function updateCurrentSection() {
  updating = false;
  let current = sections.findLastIndex((section) => section.getBoundingClientRect().top <= innerHeight * .3);
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) current = sections.length - 1;
  links.forEach((link, index) => {
    if (index === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

function scheduleSectionUpdate() {
  if (updating) return;
  updating = true;
  requestAnimationFrame(updateCurrentSection);
}

function setMenuOpen(open) {
  toggle.setAttribute("aria-expanded", String(open));
}

contents.classList.add("is-enhanced");
toggle.hidden = false;
toggle.addEventListener("click", () => setMenuOpen(toggle.getAttribute("aria-expanded") === "false"));
contents.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false);
    toggle.focus();
  }
});
links.forEach((link, index) => {
  link.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const heading = sections[index].querySelector("h2");
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    setMenuOpen(false);
  });
});

window.addEventListener("scroll", scheduleSectionUpdate, { passive: true });
window.addEventListener("resize", scheduleSectionUpdate);
window.addEventListener("hashchange", scheduleSectionUpdate);
window.addEventListener("load", scheduleSectionUpdate);
updateCurrentSection();
