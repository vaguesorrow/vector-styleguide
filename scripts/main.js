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
