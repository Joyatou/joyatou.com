const copy = document.getElementById("copy");
copy.addEventListener("click", async () => {
  const draft = new URL(document.getElementById("mail").href).searchParams.get("body");
  const result = document.getElementById("copy-result");
  try {
    await navigator.clipboard.writeText(draft.replaceAll("\r\n", "\n").trim());
    result.textContent = "コピーしました。";
  } catch {
    result.textContent = "コピーできませんでした。項目を選んでコピーしてください。";
  }
});

// 表が画面に収まる幅では横に送る必要が無いので、Tabキーで止めない
const table = document.querySelector(".table");
const fits = matchMedia("(min-width: 1024px)");
const setStop = () => { table.tabIndex = fits.matches ? -1 : 0; };
fits.addEventListener("change", setStop);
setStop();
