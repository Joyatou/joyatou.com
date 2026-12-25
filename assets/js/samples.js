const tabs = document.querySelector(".tabs");
const watch = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    const link = tabs.querySelector(`[href="#${target.id}"]`);
    if (isIntersecting) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  }
  const current = tabs.querySelector("[aria-current]");
  if (current) tabs.scrollTo({ left: current.offsetLeft - (tabs.clientWidth - current.offsetWidth) / 2 });
}, { rootMargin: "-40% 0px -60%" });
document.querySelectorAll(".job").forEach((job) => watch.observe(job));

const take = document.getElementById("take");
const play = document.querySelector(".play");
take.controls = false;
play.hidden = false;
play.addEventListener("click", () => {
  play.hidden = true;
  take.controls = true;
  take.focus();
  take.play();
});
