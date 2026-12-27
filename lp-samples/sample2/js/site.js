(() => {
  const root = document.documentElement;
  const button = document.querySelector(".menu-button");
  const menu = document.getElementById("menu");
  const behind = document.querySelectorAll("main, .site-footer");
  const links = [...menu.querySelectorAll("a")];

  button.setAttribute("role", "button");
  button.setAttribute("aria-controls", "menu");

  const setOpen = (open) => {
    menu.hidden = !open;
    root.classList.toggle("menu-open", open);
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", open ? "メニューを閉じる" : "メニューを開く");
    behind.forEach((element) => {
      element.inert = open;
    });
  };

  const toggle = () => {
    const open = menu.hidden;
    setOpen(open);
    (open ? links[0] : button).focus();
  };

  button.addEventListener("click", (event) => {
    event.preventDefault();
    toggle();
  });

  // リンクのままではスペースキーが画面を送ってしまう。
  button.addEventListener("keydown", (event) => {
    if (event.key === " ") {
      event.preventDefault();
      toggle();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (menu.hidden) return;
    if (event.key === "Escape") {
      toggle();
      return;
    }
    if (event.key !== "Tab") return;

    const last = links[links.length - 1];
    if (event.shiftKey && document.activeElement === button) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      button.focus();
    }
  });

  // 開いたまま別のページへ進み、戻るボタンで復元された時に閉じておく。
  window.addEventListener("pageshow", () => setOpen(false));

  setOpen(false);
})();
