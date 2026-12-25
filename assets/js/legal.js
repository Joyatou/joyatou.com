const toc = document.querySelector(".toc");
matchMedia("(min-width: 1024px)").addEventListener("change", (event) => { toc.open = event.matches; });

const links = [...toc.querySelectorAll("a")];
const heads = links.map((link) => document.querySelector(link.hash));
const mark = () => {
  // 最後の条は、縦に長い画面だと上まで届かない
  const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 1;
  const limit = innerHeight * .4;
  const tops = heads.map((head) => head.getBoundingClientRect().top);
  // 短い条を目次から開くと次の見出しも線の上に入るので、開いた条を優先する
  let now = links.findIndex((link) => link.hash === location.hash);
  if (now < 0 || tops[now] < 0 || (tops[now] >= limit && !atEnd)) {
    now = atEnd ? heads.length - 1 : tops.findLastIndex((top) => top < limit);
  }
  links.forEach((link, i) => {
    if (i === now) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  });
};
addEventListener("scroll", mark, { passive: true });
addEventListener("hashchange", mark);
mark();
