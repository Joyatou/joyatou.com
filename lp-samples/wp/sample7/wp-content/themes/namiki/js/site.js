(() => {
  const root = document.documentElement;
  root.classList.add("js");

  const menu = document.querySelector(".zenmen");
  document.querySelectorAll(".hiraku").forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      menu.showModal();
    }),
  );
  menu.querySelector(".tojiru").addEventListener("click", () => menu.close());
  // 端末を横にして広いヘッダーに替わったら、全面のメニューを残さない
  matchMedia("(min-width: 1100px)").addEventListener("change", (e) => e.matches && menu.open && menu.close());

  const tab = document.querySelector(".tab");
  if (!tab) return;
  const sochi = [...document.querySelectorAll(".sochi")];
  const miseru = (n) =>
    sochi.forEach((s, i) => {
      s.classList.toggle("mieru", i === n);
      s.querySelector(".zuhan").setAttribute("aria-hidden", i !== n);
    });
  tab.hidden = false;
  tab.addEventListener("change", (e) => miseru(Number(e.target.value)));
  // 戻るボタンで開き直した時は、ブラウザが前に選んだ装置を残していることがある
  miseru(Number(tab.querySelector("input:checked").value));
})();
