const form = document.getElementById("toiawase");
const shirase = document.getElementById("shirase");
const kekka = document.getElementById("kekka");
const okuru = form.querySelector(".okuru");
const ran = form.elements;
const { demo, kimari, bun: BUN } = honoyaForm;

// 選ぶ欄の値は「2名様」「なし」のような表示のままなので、数だけを取り出す
const kazu = (e) => parseInt(e.value, 10) || 0;

// 端末の年月日どうしを日数で比べる。toISOString はUTCの日付になり、日本の朝9時までは前の日にずれる
const nissu = (nen, tsuki, hi) => Date.UTC(nen, tsuki - 1, hi) / 864e5;
const kyou = (t) => nissu(t.getFullYear(), t.getMonth() + 1, t.getDate());

const hizukeMiru = () => {
  if (!ran.hizuke.value) return BUN.hizuke;
  const ima = new Date();
  const sugita = ima.getHours() * 60 + ima.getMinutes() > kimari.ji * 60;
  const ato = nissu(...ran.hizuke.value.split("-").map(Number)) - kyou(ima);
  if (ato < 1) return BUN.hizuke_sugita;
  const shimekiri = kimari.shimekiri[ran.puran.value];
  if (shimekiri && (ato < shimekiri || (ato === shimekiri && sugita))) return BUN[`hizuke_${ran.puran.value}`];
  return "";
};

const ninzuMiru = () => {
  if (!kazu(ran.otona)) return BUN.otona;
  return kazu(ran.otona) + kazu(ran.kodomo) > kimari.teiin ? BUN.otona_teiin : "";
};

// 日本語入力のまま打った全角の数字と長音も、番号としては読める
const denwaMiru = () => {
  const v = ran.denwa.value.trim().normalize("NFKC").replace(/[ー−‐–—]/g, "-");
  if (!v) return BUN.denwa;
  if (!/^[\d-]*\d[\d-]*$/.test(v)) return BUN.denwa_moji;
  return /^0\d{9,10}$/.test(v.replaceAll("-", "")) ? "" : BUN.denwa_keta;
};

const mailMiru = () => {
  const { value, validity } = ran.mail;
  if (!value.trim() && !validity.badInput) return BUN.mail;
  return !validity.typeMismatch && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? "" : BUN.mail_katachi;
};

const nanpaku = form.querySelector(".nanpaku");
const nanpakuMiru = () => {
  if (nanpaku.hidden) return "";
  const { value, validity } = ran.nanpaku;
  if (!value && !validity.badInput) return BUN.nanpaku;
  return validity.valid ? "" : BUN.nanpaku_kazu;
};

const koumoku = [
  { id: "hizuke", miru: hizukeMiru },
  { id: "haku", miru: () => (ran.haku.value ? "" : BUN.haku) },
  { id: "nanpaku", miru: nanpakuMiru },
  { id: "otona", miru: ninzuMiru, tomo: "kodomo" },
  { id: "puran", miru: () => (ran.puran.value ? "" : BUN.puran) },
  { id: "sogei", miru: () => (ran.sogei.value ? "" : BUN.sogei) },
  { id: "namae", miru: () => (ran.namae.value.trim() ? "" : BUN.namae) },
  { id: "denwa", miru: denwaMiru },
  { id: "mail", miru: mailMiru },
  { id: "doi", miru: () => (ran.doi.checked ? "" : BUN.doi) },
];

const tsunagu = (e, bunId, warui) => {
  const ids = new Set((e.getAttribute("aria-describedby") || "").split(" ").filter(Boolean));
  if (warui) {
    ids.add(bunId);
    e.setAttribute("aria-invalid", "true");
  } else {
    ids.delete(bunId);
    e.removeAttribute("aria-invalid");
  }
  if (ids.size) e.setAttribute("aria-describedby", [...ids].join(" "));
  else e.removeAttribute("aria-describedby");
};

const shirusu = (k, bun) => {
  const p = document.getElementById(`${k.id}-m`);
  p.textContent = bun;
  p.hidden = !bun;
  tsunagu(document.getElementById(k.id), p.id, Boolean(bun));
  // 合わせて7名以上の時は、大人とお子様のどちらを減らしても直る
  if (k.tomo) tsunagu(document.getElementById(k.tomo), p.id, Boolean(bun) && Boolean(ran.otona.value));
  k.bun = bun;
};

const okuriSaki = shirase.querySelector("a");
// 全部の文を並べると携帯では欄が画面の外へ出るので、最初の欄だけを知らせる。1つずつの文は欄の下に出ている
const matomeru = () => {
  const nokori = koumoku.filter((k) => k.bun);
  shirase.hidden = !nokori.length;
  if (!nokori.length) return;
  shirase.querySelector("p").textContent = "入力内容をご確認ください。";
  okuriSaki.href = `#${nokori[0].id}`;
  okuriSaki.textContent = nokori[0].bun;
};
okuriSaki.addEventListener("click", (e) => {
  e.preventDefault();
  const saki = document.getElementById(okuriSaki.hash.slice(1));
  const ireru = saki.matches("[role=radiogroup]") ? saki.querySelector("input") : saki;
  saki.closest(".gyo, .ninzu, .doi").scrollIntoView({ block: "center" });
  ireru.focus({ preventScroll: true });
});

// 知らせの枠が縮むと、記入している欄が指の下から動くので、動いた分だけ送って戻す
const ugokasazu = (e, suru) => {
  const mae = e.getBoundingClientRect().top;
  suru();
  scrollBy({ top: e.getBoundingClientRect().top - mae, behavior: "instant" });
};

// 必要な時だけ出す欄と、Safariの空の日付欄の見た目を、いまの入力に合わせる
const soroeru = () => {
  nanpaku.hidden = ran.haku.value !== kimari.choki;
  ran.hizuke.classList.toggle("kara", !ran.hizuke.value);
};

const naosu = (e) => {
  soroeru();
  kekka.replaceChildren();
  const machigai = koumoku.filter((k) => k.bun);
  if (!machigai.length) return;
  ugokasazu(e.target, () => {
    machigai.forEach((k) => {
      const bun = k.miru();
      // 打っている途中に文を替えない。直った時だけ消し、別の間違いに変わった時は欄を離れてから替える
      if (!bun || e.type === "change") shirusu(k, bun);
    });
    matomeru();
  });
};
soroeru();
// 別のページから戻った時、ブラウザは入力した値をこの後で戻す
addEventListener("pageshow", soroeru);
form.addEventListener("input", naosu);
form.addEventListener("change", naosu);

// 送信のあとの知らせ。hen には、管理画面の「メッセージ」で決めた文が入る
const shiraseru = (hen) => {
  kekka.replaceChildren(document.getElementById("kekka-bun").content.cloneNode(true));
  if (hen) kekka.querySelector(".henji").textContent = hen;
  kekka.querySelector("button").addEventListener("click", () => {
    kekka.replaceChildren();
    document.getElementById("form-dai").focus();
  });
  kekka.scrollIntoView({ block: "nearest" });
};

// Contact Form 7 も submit を受けて送信するので、先に確かめて、間違いがある時と見本の時はそこで止める
form.addEventListener("submit", (e) => {
  kekka.replaceChildren();
  koumoku.forEach((k) => shirusu(k, k.miru()));
  matomeru();
  if (shirase.hidden && !demo) {
    okuru.disabled = true;
    return;
  }
  e.preventDefault();
  e.stopImmediatePropagation();
  if (shirase.hidden) shiraseru();
  else shirase.focus();
}, true);

document.addEventListener("wpcf7submit", (e) => {
  okuru.disabled = false;
  const { status, message, invalid_fields: warui = [] } = e.detail.apiResponse;
  if (status === "mail_sent") {
    shiraseru(message);
    return;
  }
  koumoku.forEach((k) => shirusu(k, warui.find((w) => w.field === k.id)?.message ?? ""));
  matomeru();
  if (shirase.hidden) {
    shirase.hidden = false;
    shirase.querySelector("p").textContent = message;
    okuriSaki.textContent = "";
  }
  shirase.focus();
});
form.addEventListener("reset", () => setTimeout(soroeru));

const asu = new Date();
asu.setDate(asu.getDate() + 1);
ran.hizuke.min = [asu.getFullYear(), asu.getMonth() + 1, asu.getDate()].map((n) => String(n).padStart(2, "0")).join("-");

form.noValidate = true;
okuru.disabled = false;
