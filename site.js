// Две игрушки на сайте. Без скрипта всё остальное работает как обычно.

// Главная: нажатая клавиша вывески показывает, кто за ней прячется
for (const key of document.querySelectorAll(".key"))
  key.addEventListener("click", () => key.setAttribute("aria-pressed", key.getAttribute("aria-pressed") !== "true"));

// «Поворотник»: включили, и весь поток в шоке
const blinker = document.querySelector("[data-blinker]");
if (blinker) {
  const scene = document.querySelector(".scene"), say = document.querySelector(".say"), lines = say.dataset.lines.split("|");
  let turn = 0, off;
  blinker.addEventListener("click", () => {
    clearTimeout(off);
    scene.classList.remove("on");
    scene.getBoundingClientRect(); // чтобы мигание началось заново
    scene.classList.add("on");
    say.textContent = lines[turn++ % lines.length];
    off = setTimeout(() => scene.classList.remove("on"), 2800);
  });
}
