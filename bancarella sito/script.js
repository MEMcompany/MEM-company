// 1. INSERISCI QUI IL NUMERO DI CELLULARE PER GLI ORDINI (es. "393331234567")
// Se lo lasci vuoto "", il tasto aprirà il link del canale qui sotto.
const numeroWhatsApp = "";
const linkCanaleWhatsApp = "https://whatsapp.com/channel/0029VbEhw9t0VycEVhUXsu1n";

let nickname = "";
let user = "";
let fotoProfilo = "";
let codiceSegreto = "";
let tempNick = "";
let tempEmail = "";
let tempPass = "";
let carrello = [];

window.onload = function() {
  let salvato = localStorage.getItem("mem_account");
  if (salvato) {
    let dati = JSON.parse(salvato);
    if (dati.loggato) {
      nickname = dati.nickname;
      user = dati.email;
      fotoProfilo = dati.foto || "";
    }
  }

  let carrelloSalvato = localStorage.getItem("mem_carrello");
  if (carrelloSalvato) {
    carrello = JSON.parse(carrelloSalvato);
  }

  preparaProdotti();
  attivaZoom();
  aggiorna();
};

function preparaProdotti() {
  document.querySelectorAll('.item').forEach(item => {
    let info = item.querySelector('.info');
    let nome = info.querySelector('span').textContent.trim();
    let prezzoSpan = info.querySelector('.prezzo');
    let prezzoTesto = prezzoSpan.textContent.replace('€', '').replace(',', '.').trim();
    let prezzoNum = parseFloat(prezzoTesto) || 0;

    let boxAzione = document.createElement('div');
    boxAzione.className = 'azione-prod';

    let btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-add';
    btn.textContent = '+ Aggiungi';
    btn.onclick = function() {
      aggiungiAlCarrello(nome, prezzoNum);
    };

    boxAzione.appendChild(prezzoSpan);
    boxAzione.appendChild(btn);
    info.appendChild(boxAzione);
  });
}

function aggiungiAlCarrello(nome, prezzo) {
  let esistente = carrello.find(p => p.nome === nome);
  if (esistente) {
    esistente.qty += 1;
  } else {
    carrello.push({ nome: nome, prezzo: prezzo, qty: 1 });
  }
  salvaCarrello();
  aggiorna();
  mostraToast("🛒 Aggiunto: " + nome);
}

function cambiaQuantita(index, delta) {
  carrello[index].qty += delta;
  if (carrello[index].qty <= 0) {
    carrello.splice(index, 1);
  }
  salvaCarrello();
  aggiorna();
}

function svuotaCarrello() {
  carrello = [];
  salvaCarrello();
  aggiorna();
}

function salvaCarrello() {
  localStorage.setItem("mem_carrello", JSON.stringify(carrello));
}

function mostraToast(testo) {
  let toast = document.getElementById('toast-carrello');
  toast.textContent = testo;
  toast.style.display = 'block';
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => {
    toast.style.display = 'none';
  }, 2000);
}

function generaTestoOrdine() {
  let messaggio = "Ciao M.E.M. and COMPANY! Sono " + nickname + " (" + user + ").\nEcco cosa vorrei prenotare:\n\n";

  if (carrello.length === 0) {
    messaggio += "- (Nessun articolo selezionato nel carrello, vorrei chiedere informazioni su...)";
  } else {
    let totale = 0;
    carrello.forEach(p => {
      let sub = p.prezzo * p.qty;
      totale += sub;
      messaggio += "• " + p.qty + "x " + p.nome + " (" + sub.toFixed(2).replace('.', ',') + " €)\n";
    });
    messaggio += "\nTotale indicativo: " + totale.toFixed(2).replace('.', ',') + " €";
  }

  return messaggio;
}

function copiaCarrello() {
  let testo = generaTestoOrdine();

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(testo).then(confermaCopia);
  } else {
    let area = document.createElement("textarea");
    area.value = testo;
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    document.body.removeChild(area);
    confermaCopia();
  }
}

function confermaCopia() {
  let msg = document.getElementById('msg-copiato');
  let btn = document.getElementById('btn-copia');
  msg.style.display = 'block';
  btn.textContent = '✅ Carrello Copiato!';

  setTimeout(() => {
    btn.textContent = '📋 Copia Carrello';
  }, 3000);
}

function renderCarrello() {
  let contenitore = document.getElementById('contenuto-carrello');
  let totalePezzi = carrello.reduce((acc, p) => acc + p.qty, 0);
  document.getElementById('badge-carrello').textContent = totalePezzi;

  if (carrello.length === 0) {
    contenitore.innerHTML = "<p style='text-align:center; color:#78716c; font-style:italic;'>Il tuo carrello è ancora vuoto. Vai su <strong>Prodotti</strong> per scegliere cosa prenotare!</p>";
    return;
  }

  let html = "";
  let totaleEuro = 0;

  carrello.forEach((p, idx) => {
    let sub = p.prezzo * p.qty;
    totaleEuro += sub;
    html += `
      <div class="cart-row">
        <div>
          <strong>${p.nome}</strong><br>
          <span style="font-size:13px; color:#78716c;">${p.prezzo.toFixed(2).replace('.', ',')} € cad.</span>
        </div>
        <div class="cart-controls">
          <button type="button" class="btn-qty" onclick="cambiaQuantita(${idx}, -1)">-</button>
          <strong style="min-width:20px; text-align:center;">${p.qty}</strong>
          <button type="button" class="btn-qty" onclick="cambiaQuantita(${idx}, 1)">+</button>
          <strong style="color:#9a3412; min-width:65px; text-align:right;">${sub.toFixed(2).replace('.', ',')} €</strong>
        </div>
      </div>
    `;
  });

  html += `
    <div class="cart-total">Totale: ${totaleEuro.toFixed(2).replace('.', ',')} €</div>
    <div style="text-align:right;">
      <button type="button" class="btn-svuota" onclick="svuotaCarrello()">🗑️ Svuota carrello</button>
    </div>
  `;

  contenitore.innerHTML = html;
}

function salvaAccount(loggato) {
  let vecchio = JSON.parse(localStorage.getItem("mem_account") || "{}");
  let dati = {
    nickname: nickname || vecchio.nickname || "",
    email: user || vecchio.email || "",
    password: tempPass || vecchio.password || "",
    foto: fotoProfilo !== "" ? fotoProfilo : (vecchio.foto || ""),
    loggato: loggato
  };
  localStorage.setItem("mem_account", JSON.stringify(dati));
}

function apri(id) {
  document.querySelectorAll('.pag').forEach(p => p.style.display = 'none');
  document.getElementById(id).style.display = 'block';
  document.getElementById('msg-copiato').style.display = 'none';
  aggiorna();
}

function mostraErrore(idElemento, testo) {
  let err = document.getElementById(idElemento);
  err.textContent = testo;
  err.style.display = 'block';
}

function mostraSoloLogin() {
  document.getElementById('form-reg').style.display = 'none';
  document.getElementById('form-login-solo').style.display = 'block';
  document.getElementById('err-login').style.display = 'none';
}

function mostraSoloReg() {
  document.getElementById('form-login-solo').style.display = 'none';
  document.getElementById('form-reg').style.display = 'block';
  document.getElementById('err').style.display = 'none';
}

function inviaCodice() {
  let n = document.getElementById('nick').value.trim();
  let e = document.getElementById('email').value.trim().toLowerCase();
  let e2 = document.getElementById('email2').value.trim().toLowerCase();
  let p = document.getElementById('pass').value;
  let schemaEmail = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/;

  if (n.length < 2) return mostraErrore('err', "Inserisci un nickname di almeno 2 caratteri.");
  if (!schemaEmail.test(e)) return mostraErrore('err', "Inserisci un indirizzo email valido.");
  if (e !== e2) return mostraErrore('err', "Le due email non coincidono.");
  if (p.length < 4) return mostraErrore('err', "La password deve avere almeno 4 caratteri.");

  document.getElementById('err').style.display = 'none';
  codiceSegreto = Math.floor(100000 + Math.random() * 900000).toString();
  tempNick = n;
  tempEmail = e;
  tempPass = p;

  alert("Codice di verifica per " + e + ": " + codiceSegreto);

  document.getElementById('form-reg').style.display = 'none';
  document.getElementById('step-codice').style.display = 'block';
  document.getElementById('mail-dest').textContent = e;
}

function verificaCodice() {
  let inserito = document.getElementById('codice-input').value.trim();
  if (inserito !== codiceSegreto) {
    document.getElementById('err-cod').style.display = 'block';
    return;
  }
  document.getElementById('err-cod').style.display = 'none';
  document.getElementById('step-codice').style.display = 'none';
  nickname = tempNick;
  user = tempEmail;
  fotoProfilo = "";
  salvaAccount(true);
  aggiorna();
}

function tornaIndietro() {
  document.getElementById('step-codice').style.display = 'none';
  document.getElementById('form-reg').style.display = 'block';
  document.getElementById('codice-input').value = "";
}

function accediSubito() {
  let e = document.getElementById('login-email').value.trim().toLowerCase();
  let p = document.getElementById('login-pass').value;
  let salvato = localStorage.getItem("mem_account");

  if (!salvato) {
    return mostraErrore('err-login', "Nessun account registrato su questo dispositivo. Registrati prima!");
  }

  let dati = JSON.parse(salvato);
  if (dati.email !== e || dati.password !== p) {
    return mostraErrore('err-login', "Email o password errati.");
  }

  document.getElementById('err-login').style.display = 'none';
  nickname = dati.nickname;
  user = dati.email;
  fotoProfilo = dati.foto || "";
  salvaAccount(true);
  aggiorna();
}

function cambiaFoto(event) {
  let file = event.target.files[0];
  if (!file) return;
  let reader = new FileReader();
  reader.onload = function(e) {
    fotoProfilo = e.target.result;
    salvaAccount(true);
    aggiorna();
  };
  reader.readAsDataURL(file);
}

function logout() {
  salvaAccount(false);
  nickname = "";
  user = "";
  fotoProfilo = "";
  codiceSegreto = "";
  tempPass = "";
  document.getElementById('login-pass').value = "";
  aggiorna();
}

function aggiorna() {
  renderCarrello();

  let salvato = localStorage.getItem("mem_account");
  let registrato = salvato && JSON.parse(salvato).email;

  document.getElementById('pallino').style.display = user ? 'block' : 'none';
  document.getElementById('profilo').style.display = user ? 'block' : 'none';
  document.getElementById('no-log').style.display = user ? 'none' : 'block';
  document.getElementById('si-log').style.display = user ? 'block' : 'none';

  if (user) {
    document.getElementById('form-reg').style.display = 'none';
    document.getElementById('form-login-solo').style.display = 'none';
  } else if (registrato) {
    document.getElementById('form-reg').style.display = 'none';
    document.getElementById('form-login-solo').style.display = 'block';
    document.getElementById('login-email').value = JSON.parse(salvato).email;
  } else {
    document.getElementById('form-reg').style.display = 'block';
    document.getElementById('form-login-solo').style.display = 'none';
  }

  if (user && fotoProfilo) {
    document.getElementById('nav-icona-default').style.display = 'none';
    document.getElementById('nav-foto').style.display = 'block';
    document.getElementById('nav-foto').src = fotoProfilo;
    document.getElementById('profilo-foto').src = fotoProfilo;
  } else {
    document.getElementById('nav-icona-default').style.display = 'block';
    document.getElementById('nav-foto').style.display = 'none';
    document.getElementById('profilo-foto').src = "https://placehold.co";
  }

  if (user) {
    document.getElementById('user-txt').textContent = nickname;
    document.getElementById('user-mail').textContent = user;
    document.getElementById('nick-ok').textContent = nickname;
    document.getElementById('mail-ok').textContent = user;

    let testoMessaggio = generaTestoOrdine();
    let waLink = document.getElementById('wa-link');

    if (numeroWhatsApp !== "") {
      waLink.href = "https://wa.me" + numeroWhatsApp + "?text=" + encodeURIComponent(testoMessaggio);
    } else {
      waLink.href = linkCanaleWhatsApp;
    }
  }
}

function attivaZoom() {
  document.querySelectorAll('.item img').forEach(img => {
    img.onclick = function() {
      let box = document.getElementById('lightbox');
      let imgZoom = document.getElementById('img-zoom');
      let didascalia = document.getElementById('didascalia-zoom');

      imgZoom.src = this.src;
      let nomeProdotto = this.parentElement.querySelector('.info span').textContent;
      didascalia.textContent = nomeProdotto;

      box.style.display = 'flex';
    };
  });
}

function chiudiZoom() {
  document.getElementById('lightbox').style.display = 'none';
}

