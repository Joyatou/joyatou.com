const ugoki = matchMedia("(prefers-reduced-motion: no-preference)");
const keitai = matchMedia("(max-width: 767px)");
const YANE = 1400;
// 携帯の幅では写真が図の下に隠れるので、誰も選ばないうちは囲炉裏の間を見せておく
const HAJIME = "囲炉裏の間";

const mado = document.querySelector(".mado");
const ban = mado.querySelector(".ban");
const fuda = [...mado.querySelectorAll(".na .fuda")];
const shitsu = [...mado.querySelectorAll(".shitsu")];
const yuka = new Map([...mado.querySelectorAll(".room")].map((g) => [g.dataset.room, g]));

// 図の上の輪は札と同じ働きをする。読み上げとキーボードでは二重になるので、札だけを使う
const wa = fuda.map((f) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "wa";
  b.tabIndex = -1;
  b.ariaHidden = "true";
  b.dataset.room = f.dataset.room;
  b.style.cssText = f.style.cssText;
  ban.append(b);
  return b;
});

// 画面の大きさと選んだ部屋で、図の上の端が変わる。枝先がほとんど外へ出た木は、幹だけの線に見えるので消す
const e = mado.querySelector(".e");
const ki = [...mado.querySelectorAll(".ichiboku")];
const MIERU = .35;
const kiMiru = () => {
  const ue = e.getBoundingClientRect().top;
  const kakusu = ki.map((k) => {
    const { top, bottom, height } = k.firstElementChild.getBoundingClientRect();
    return top < ue && (bottom - ue) / height < MIERU;
  });
  ki.forEach((k, i) => k.classList.toggle("kakusu", kakusu[i]));
};
[ban, e].forEach((b) => b.addEventListener("transitionend", (ev) => { if (ev.target === b) kiMiru(); }));
new ResizeObserver(kiMiru).observe(e);

let erabi = null;

const miseru = () => {
  const ima = erabi ?? (keitai.matches ? HAJIME : null);
  mado.classList.toggle("yotta", Boolean(erabi));
  yuka.forEach((g, na) => g.classList.toggle("on", na === ima));
  [...wa, ...shitsu].forEach((b) => b.classList.toggle("on", b.dataset.room === ima));
  fuda.forEach((f) => f.setAttribute("aria-pressed", f.dataset.room === ima));
};

const erabu = (na) => {
  erabi = na === erabi ? null : na;
  miseru();
};

fuda.forEach((f, i) => {
  const na = f.dataset.room;
  const g = yuka.get(na);
  [f, wa[i], g].forEach((b) => b.addEventListener("click", () => erabu(na)));
  g.addEventListener("pointerenter", () => f.classList.add("fure"));
  g.addEventListener("pointerleave", () => f.classList.remove("fure"));
});

const heyaTojiru = () => {
  const f = fuda.find((b) => b.dataset.room === erabi);
  erabu(erabi);
  f.focus({ preventScroll: true });
};
shitsu.forEach((s) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "heya-toji";
  b.textContent = "閉じる";
  b.addEventListener("click", heyaTojiru);
  s.querySelector("img").after(b);
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && erabi && !e.defaultPrevented) heyaTojiru(); });
keitai.addEventListener("change", miseru);

miseru();
const aita = () => mado.classList.add("aita");
const aku = () => mado.classList.add("aku");
if (ugoki.matches) {
  setTimeout(() => { aku(); setTimeout(aita, YANE); }, 600);
} else {
  aku();
  aita();
}
