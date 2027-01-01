const farger = {
  Lime: "#D4FF4F",
  Rosa: "#FF5FAE",
  Blå: "#7FA2FF",
  Orange: "#FF9A4D",
  Lila: "#C08BFF",
  Turkos: "#4FE3D0",
  Gul: "#FFD84D",
  Röd: "#FF6B5E",
  Mint: "#A5F2BC",
  Persika: "#FFC9AD"
};

const pass = hamta("pass", []);
const steg = hamta("steg", {});
const valda = hamta("farger", { jag: "Lime", kompis: "Rosa" });

function hamta(namn, reserv) {
  return JSON.parse(localStorage.getItem(namn)) || reserv;
}

function lagra(namn, sak) {
  localStorage.setItem(namn, JSON.stringify(sak));
}

function text(id, innehall) {
  document.getElementById(id).textContent = innehall;
}

function somDatum(dag) {
  return dag.toLocaleDateString("sv-SE");
}

function veckansDagar() {
  const mandag = new Date();
  mandag.setDate(mandag.getDate() - (mandag.getDay() + 6) % 7);
  return [0, 1, 2, 3, 4, 5, 6].map(function (antal) {
    const dag = new Date(mandag);
    dag.setDate(mandag.getDate() + antal);
    return dag;
  });
}

function ritaHem() {
  ritaPass();
  const idag = new Date();
  const dagar = veckansDagar();
  const datum = dagar.map(somDatum);
  const veckansPass = pass.filter(p => datum.includes(p.datum));
  const minuter = veckansPass.reduce((summa, p) => summa + Number(p.minuter), 0);


  text("datum", idag.toLocaleDateString("sv-SE", { weekday: "long", day: "numeric", month: "long" }));
  text("jagMin", minuter);
  text("kompisMin", 0);
  text("totalt", minuter);
  document.getElementById("steg").value = steg[somDatum(idag)] || "";

  const vecka = document.getElementById("vecka");
  vecka.innerHTML = "";
  dagar.forEach(function (dag, nummer) {
    const ruta = document.createElement("div");
    const arIdag = datum[nummer] === somDatum(idag);
    const harTranat = veckansPass.some(p => p.datum === datum[nummer]);
    ruta.className = "dag";
    ruta.innerHTML = `
      <small>${"MTOTFLS"[nummer]}</small>
      <span class="${arIdag ? "idag" : ""}">${dag.getDate()}</span>
      <i class="${harTranat ? "tranat" : ""}"></i>`;
    vecka.appendChild(ruta);
  });
}

function ritaFarger(id, vem, andra) {
  const lada = document.getElementById(id);
  lada.innerHTML = "";
  for (const namn in farger) {
    const knapp = document.createElement("button");
    knapp.innerHTML = `<span style="background:${farger[namn]}"></span>${namn}`;
    knapp.className = valda[vem] === namn ? "vald" : "";
    knapp.disabled = valda[andra] === namn;
    knapp.onclick = function () {
      valda[vem] = namn;
      lagra("farger", valda);
      visaFarger();
    };
    lada.appendChild(knapp);
  }
}

function visaFarger() {
  document.documentElement.style.setProperty("--jag", farger[valda.jag]);
  document.documentElement.style.setProperty("--kompis", farger[valda.kompis]);
  ritaFarger("fargerJag", "jag", "kompis");
  ritaFarger("fargerKompis", "kompis", "jag");
}

function visaSida(namn) {
  document.querySelectorAll(".sida").forEach(s => s.hidden = s.id !== namn);
  document.querySelectorAll("nav [data-sida]").forEach(k => k.classList.toggle("aktiv", k.dataset.sida === namn));
  window.scrollTo(0, 0);
}

const ruta = document.getElementById("ruta");
const formular = document.getElementById("formular");
let andrarPass = null;

function oppnaRuta(p) {
  andrarPass = p;
  formular.reset();
  formular.querySelector("h2").textContent = p ? "Ändra pass" : "Logga pass";
  document.getElementById("dag").value = p ? p.datum : somDatum(new Date());
  if (p) {
    document.getElementById("typ").value = p.typ;
    document.getElementById("minuter").value = p.minuter;
    document.getElementById("intensitet").value = p.intensitet;
  }
  ruta.showModal();
}

function taBort(p) {
  if (confirm("Vill du ta bort passet?")) {
    pass.splice(pass.indexOf(p), 1);
    lagra("pass", pass);
    ritaHem();
  }
}

function gorKnapp(namn, klick) {
  const knapp = document.createElement("button");
  knapp.textContent = namn;
  knapp.onclick = klick;
  return knapp;
}

function ritaPass() {
  const lada = document.getElementById("senaste");
  lada.innerHTML = "<b>Senaste passen</b>";
  lada.hidden = pass.length === 0;
  const nyastForst = [...pass].reverse().sort((a, b) => b.datum.localeCompare(a.datum));
  nyastForst.slice(0, 5).forEach(function (p) {
    const rad = document.createElement("div");
    const info = document.createElement("span");
    const knappar = document.createElement("div");
    rad.className = "passrad";
    knappar.className = "knappar";
    info.textContent = `${p.typ}, ${p.minuter} min\n${p.datum}`;
    knappar.append(
      gorKnapp("Ändra", () => oppnaRuta(p)),
      gorKnapp("Ta bort", () => taBort(p))
    );
    rad.append(info, knappar);
    lada.appendChild(rad);
  });
}

document.querySelectorAll("nav [data-sida]").forEach(k => k.onclick = () => visaSida(k.dataset.sida));
document.getElementById("plus").onclick = () => oppnaRuta(null);
document.getElementById("stang").onclick = () => ruta.close();

document.getElementById("steg").onchange = function (handelse) {
  steg[somDatum(new Date())] = Number(handelse.target.value);
  lagra("steg", steg);
};

formular.onsubmit = function (handelse) {
  handelse.preventDefault();
  const nytt = {
    datum: document.getElementById("dag").value,
    typ: document.getElementById("typ").value,
    minuter: Number(document.getElementById("minuter").value),
    intensitet: document.getElementById("intensitet").value
  };
  if (andrarPass) {
    Object.assign(andrarPass, nytt);
  } else {
    pass.push(nytt);
  }
  lagra("pass", pass);
  ruta.close();
  ritaHem();
  visaSida("hem");
};

visaFarger();
ritaHem();
visaSida("hem");