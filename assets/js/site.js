const head = document.querySelector(".head");
new IntersectionObserver(([hero]) => head.classList.toggle("is-stuck", !hero.isIntersecting), { rootMargin: "-64px 0px 0px" })
  .observe(document.querySelector("[data-hero]"));

const menu = document.getElementById("menu");
menu.tabIndex = -1;
document.getElementById("menu-open").addEventListener("click", () => {
  menu.showModal();
  // Safariは開いた直後に「閉じる」へ枠を出すので、フォーカスをメニュー自体に置く
  menu.focus();
});
menu.addEventListener("click", (event) => {
  if (event.target.closest("a, #menu-close")) menu.close();
});
matchMedia("(min-width: 1024px)").addEventListener("change", () => menu.close());
