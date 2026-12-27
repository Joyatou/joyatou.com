(() => {
  const LEAVE_MS = 200;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const list = document.querySelector(".tsukinami");
  const tabs = [...list.querySelectorAll("a")];
  const months = tabs.map((tab) => document.querySelector(tab.hash));

  let current = 0;
  let timer = 0;

  list.setAttribute("role", "tablist");
  list.setAttribute("aria-labelledby", "midashi");
  tabs.forEach((tab, i) => {
    tab.parentElement.setAttribute("role", "presentation");
    tab.id = `tab-${months[i].id}`;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", months[i].id);
    months[i].setAttribute("role", "tabpanel");
    months[i].setAttribute("aria-labelledby", tab.id);
    months[i].querySelector("h2").tabIndex = -1;
  });

  const mark = () => {
    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", String(i === current));
      tab.tabIndex = i === current ? 0 : -1;
    });
  };

  const show = (animate) => {
    months.forEach((month, i) => {
      month.classList.remove("is-leaving", "is-entering");
      month.classList.toggle("is-open", i === current);
    });
    if (!animate) return;
    const month = months[current];
    month.classList.add("is-entering");
    month.getBoundingClientRect();
    month.classList.remove("is-entering");
  };

  const select = (index, { animate = true, then = () => {} } = {}) => {
    const previous = months.findIndex((month) => month.classList.contains("is-open"));
    current = (index + months.length) % months.length;
    mark();
    clearTimeout(timer);

    if (!animate || reduced.matches || previous === current) {
      show(false);
      then();
      return;
    }
    months[previous].classList.add("is-leaving");
    timer = setTimeout(() => {
      show(true);
      then();
    }, LEAVE_MS);
  };

  const remember = () => history.replaceState(null, "", `#${months[current].id}`);

  const openFromHash = () => {
    const target = document.getElementById(location.hash.slice(1));
    const index = months.findIndex((month) => month.contains(target));
    if (index < 0) return;
    select(index, { animate: false, then: () => target.scrollIntoView() });
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", (event) => {
      event.preventDefault();
      select(i);
      remember();
    });
  });

  // 月は右から左へ進むので、左の矢印が次の月になる。
  list.addEventListener("keydown", (event) => {
    const next = {
      ArrowLeft: current + 1,
      ArrowRight: current - 1,
      Home: 0,
      End: months.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next);
    remember();
    tabs[current].focus();
  });

  document.querySelectorAll(".mae-tsugi a").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const index = months.findIndex((month) => `#${month.id}` === link.hash);
      select(index, {
        then: () => {
          months[current].querySelector("h2").focus({ preventScroll: true });
          months[current].scrollIntoView();
        },
      });
      remember();
    });
  });

  window.addEventListener("hashchange", openFromHash);
  mark();
  openFromHash();
})();
