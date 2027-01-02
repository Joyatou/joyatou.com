(() => {
  const narabi = document.querySelector(".tsuki-narabi");
  // 初めから見えている一覧を消すとちらつくので、画面より下にある時だけ待たせる。
  if (narabi.getBoundingClientRect().top < window.innerHeight) return;

  narabi.classList.add("matsu");
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      narabi.classList.replace("matsu", "narabu");
      observer.disconnect();
    },
    { rootMargin: "0px 0px -25%" },
  );
  observer.observe(narabi);
})();
