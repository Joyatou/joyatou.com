const form = document.getElementById("toiawase");
const shirase = document.getElementById("shirase");
const kekka = document.getElementById("kekka");
const okuru = form.querySelector(".okuru");
const ran = form.elements;

// 端末の年月日どうしを日数で比べる。toISOString はUTCの日付になり、日本の朝9時までは前の日にずれる
const nissu = (nen, tsuki, hi) => Date.UTC(nen, tsuki - 1, hi) / 864e5;
const kyou = (t) => nissu(t.getFullYear(), t.getMonth() + 1, t.getDate());

const hizukeMiru = () => {
  if (!ran.hizuke.value) return "ご宿泊日をお選びください。";
  const ima = new Date();
  const sugita = ima.getHours() * 60 + ima.getMinutes() > 19 * 60;
  const ato = nissu(...ran.hizuke.value.split("-").map(Number)) - kyou(ima);
  if (ato < 1) return "ご宿泊日には、明日以降の日付をお選びください。";
  if (ran.puran.value === "shokuji" && (ato < 3 || (ato === 3 && sugita))) return "1泊2食付はご宿泊日の3日前の19:00までのご予約をお願いしております。ご宿泊日かプランをお選び直しください。";
  if (ran.puran.value === "sudomari" && ato === 1 && sugita) return "素泊まりはご宿泊日の前日19:00までのご予約をお願いしております。ご宿泊日をお選び直しください。";
  return "";
};

const ninzuMiru = () => {
  if (!ran.otona.value) return "大人の人数をお選びください。";
  return Number(ran.otona.value) + Number(ran.kodomo.value) > 6 ? "大人と3歳以上のお子様を合わせて、6名様までご利用いただけます。人数をお選び直しください。" : "";
};

// 日本語入力のまま打った全角の数字と長音も、番号としては読める
const denwaMiru = () => {
  const v = ran.denwa.value.trim().normalize("NFKC").replace(/[ー−‐–—]/g, "-");
  if (!v) return "電話番号をご入力ください。";
  if (!/^[\d-]*\d[\d-]*$/.test(v)) return "電話番号は数字とハイフンでご入力ください。";
  return /^0\d{9,10}$/.test(v.replaceAll("-", "")) ? "" : "電話番号は市外局番から、10桁か11桁でご入力ください。";
};

const mailMiru = () => {
  const { value, validity } = ran.mail;
  if (!value.trim() && !validity.badInput) return "メールアドレスをご入力ください。";
  return !validity.typeMismatch && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? "" : "メールアドレスに誤りがないかご確認ください（例：hanako@example.com）。";
};

const nanpaku = form.querySelector(".nanpaku");
const nanpakuMiru = () => {
  if (nanpaku.hidden) return "";
  const { value, validity } = ran.nanpaku;
  if (!value && !validity.badInput) return "泊数をご入力ください。";
  return validity.valid ? "" : "泊数は4以上の数字でご入力ください。";
};

const koumoku = [
  { id: "hizuke", miru: hizukeMiru },
  { id: "haku", miru: () => (ran.haku.value ? "" : "泊数をお選びください。") },
  { id: "nanpaku", miru: nanpakuMiru },
  { id: "otona", miru: ninzuMiru, tomo: "kodomo" },
  { id: "puran", miru: () => (ran.puran.value ? "" : "プランをお選びください。") },
  { id: "sogei", miru: () => (ran.sogei.value ? "" : "送迎のご希望をお選びください。") },
  { id: "namae", miru: () => (ran.namae.value.trim() ? "" : "お名前をご入力ください。") },
  { id: "denwa", miru: denwaMiru },
  { id: "mail", miru: mailMiru },
  { id: "doi", miru: () => (ran.doi.checked ? "" : "個人情報の取扱いをお読みのうえ、チェックを入れてください。") },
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
  nanpaku.hidden = ran.haku.value !== "4";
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

form.addEventListener("submit", (e) => {
  e.preventDefault();
  kekka.replaceChildren();
  koumoku.forEach((k) => shirusu(k, k.miru()));
  matomeru();
  if (!shirase.hidden) {
    shirase.focus();
    return;
  }
  kekka.append(document.getElementById("kekka-bun").content.cloneNode(true));
  kekka.querySelector("button").addEventListener("click", () => {
    kekka.replaceChildren();
    document.getElementById("form-dai").focus();
  });
  kekka.scrollIntoView({ block: "nearest" });
});

const asu = new Date();
asu.setDate(asu.getDate() + 1);
ran.hizuke.min = [asu.getFullYear(), asu.getMonth() + 1, asu.getDate()].map((n) => String(n).padStart(2, "0")).join("-");

form.noValidate = true;
okuru.disabled = false;
