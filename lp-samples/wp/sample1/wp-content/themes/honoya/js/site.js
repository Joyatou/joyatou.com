// 読み込みが済んだら残りの写真も取り寄せる。下まで見ずに印刷すると、写真が抜けるため
addEventListener("load", () => {
  document.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = "eager"; });
});

const men = document.querySelector(".menyu");
const hiraku = document.querySelector(".menyu-botan");
const tojiru = men.querySelector(".tojiru");
const ushiro = document.querySelectorAll("main, footer");
const aiteru = () => men.classList.contains("aki");

const kirikae = (aki) => {
  men.classList.toggle("aki", aki);
  hiraku.setAttribute("aria-expanded", aki);
  ushiro.forEach((e) => { e.inert = aki; });
  document.body.style.overflow = aki ? "hidden" : "";
  (aki ? tojiru : hiraku).focus();
};
hiraku.addEventListener("click", () => kirikae(true));
tojiru.addEventListener("click", () => kirikae(false));
document.addEventListener("click", (e) => {
  if (aiteru() && !men.contains(e.target) && !hiraku.contains(e.target)) kirikae(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !aiteru()) return;
  e.preventDefault();
  kirikae(false);
});
// 開いたまま横に向けると、本文が押せないまま残る
matchMedia("(max-width: 767px)").addEventListener("change", () => { if (aiteru()) kirikae(false); });
