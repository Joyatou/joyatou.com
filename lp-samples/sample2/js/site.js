(() => {
  const button = document.querySelector(".menu-button");
  const menu = document.getElementById("menu");
  const wide = matchMedia("(min-width: 1024px)");
  const behind = document.querySelectorAll("main, .site-footer");

  const setOpen = (open) => {
    menu.classList.toggle("hiraku", open);
    button.setAttribute("aria-expanded", String(open));
    button.textContent = open ? "閉じる" : "メニュー";
    behind.forEach((element) => {
      element.inert = open;
    });
  };

  button.setAttribute("role", "button");
  button.setAttribute("aria-controls", "menu");
  button.addEventListener("click", (event) => {
    event.preventDefault();
    setOpen(!menu.classList.contains("hiraku"));
  });
  // リンクのままではスペースキーが画面を送ってしまう。
  button.addEventListener("keydown", (event) => {
    if (event.key === " ") {
      event.preventDefault();
      button.click();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.classList.contains("hiraku")) {
      setOpen(false);
      button.focus();
    }
  });
  // 開いたまま画面を広げると、後ろの本文が押せないまま残る。
  wide.addEventListener("change", () => setOpen(false));
  window.addEventListener("pageshow", () => setOpen(false));
})();

