/* Startseite: Teams einstellen, QR-Code für die Handys */
function homeV() {
  const live = S.game && S.game.phase !== 'end';
  return `<div class="home"><section class="hero"><div class="hero-t"><h1>Der rote Faden</h1>
<div class="cnt" role="group" aria-label="Wie viele Teams?"><span>Wie viele Teams?</span>${[1, 2, 3, 4].map(n => `<button class="btn${n === SETUP.n ? ' on' : ''}" data-act="count" data-a="${n}" aria-pressed="${n === SETUP.n}">${n}</button>`).join('')}</div>
<div class="tset">${setupTeams().map((t, i) => `<label class="trow" id="hb${i}" style="--tc:${t.c}"><input data-name="${i}" value="${esc(SETUP.names[i])}" placeholder="${std(i)}" maxlength="24" autocomplete="off" spellcheck="false" aria-label="Name von ${std(i)}"><small data-ph="${i}">${phoneTxt(i)}</small><small>Taste ${esc(KEYS[i] ?? '')}</small></label>`).join('')}</div>
<div class="row">${live ? '<button class="btn pri big" data-act="resume">Spiel fortsetzen</button><button class="btn big" data-act="newgame">Neues Spiel</button>' : '<button class="btn pri big" data-act="newgame">Spiel starten</button>'}<button class="btn big" data-act="tv">TV-Fenster</button></div>
</div><div class="hero-a" data-join="home">${joinH('home')}</div></section></div>`;
}
function joinH(where) {
  const home = where === 'home', j = joinInfo(), i = NET.info ? NET.info.st : '';
  if (j && qrOk(j.qr)) return home
    ? `<div class="join"><b>Handy als Buzzer</b>${qrH(j.qr)}<span class="jurl">${short(j.url)}</span></div>`
    : `<section class="cbox hbox">${qrH(j.qr)}<div><h3>Handy-Buzzer</h3><span class="jurl">${short(j.url)}</span></div></section>`;
  const t = NET.st === 'off' ? (home ? 'Für Buzzer auf dem Handy das Spiel mit start.bat öffnen.' : '')
    : NET.st === 'lost' ? 'Handy-Buzzer sind getrennt. Ist das Fenster von start.bat noch offen?'
    : NET.st === 'other' ? 'Die Handy-Buzzer gehören gerade zu einem anderen Spielfenster. Hier klicken holt sie zurück.'
    : i === 'missing' ? 'Für Buzzer auf dem Handy fehlt das Programm „cloudflared“. start.bat neu öffnen und mit J installieren.'
    : i === 'fail' ? 'Keine Verbindung für die Handy-Buzzer, neuer Versuch läuft. Hat dieser PC Internet?'
    : 'Der QR-Code für die Handy-Buzzer kommt gleich …';
  return (home ? ART : '') + (t ? `<p class="${home ? 'jnote' : 'cbox'}">${t}</p>` : '');
}
