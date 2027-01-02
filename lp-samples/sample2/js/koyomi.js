(() => {
  const obi = document.querySelector(".obi");
  const narabi = obi.querySelector("ul");
  const tsuki = [...obi.querySelectorAll("a")].map((link) => ({
    link,
    section: document.querySelector(link.hash),
  }));
  let ima = tsuki[0];
  let matteru = false;

  const hakaru = () => {
    document.documentElement.style.setProperty("--obi", `${obi.offsetHeight - 1}px`);
  };

  const utsusu = () => {
    matteru = false;
    const shita = obi.getBoundingClientRect().bottom + 1;
    const tsugi = tsuki.findLast(({ section }) => section.getBoundingClientRect().top <= shita) || tsuki[0];
    if (tsugi === ima) return;
    ima.link.removeAttribute("aria-current");
    tsugi.link.setAttribute("aria-current", "true");
    ima = tsugi;
    // 携帯の幅では帯が画面より長いので、いまの月が見える所まで横に送る。
    narabi.scrollLeft = tsugi.link.offsetLeft - (narabi.clientWidth - tsugi.link.offsetWidth) / 2;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (matteru) return;
      matteru = true;
      requestAnimationFrame(utsusu);
    },
    { passive: true },
  );
  window.addEventListener("resize", hakaru);
  hakaru();
  utsusu();
})();
