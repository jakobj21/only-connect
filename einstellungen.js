/* =========================================================================
   DER ROTE FADEN – Quiz für bis zu 4 Teams

   Die Fragen stehen in fragen.js.

   Bedienung
     Teams:         Anzahl und Namen auf der Startseite einstellen.
     Buzzer:        Tasten aus CONFIG.buzzerKeys (Team 1–4). Gehen auch im TV-Fenster.
     Handy-Buzzer:  Spiel mit start.bat öffnen, dann erscheint auf der Startseite und im
                    TV-Fenster ein QR-Code. Die Handys brauchen nur Internet, kein
                    gemeinsames WLAN. Siehe Ordner handy.
     Runde starten: Leertaste
     Runde 1 + 2:   Leertaste = nächster Hinweis bzw. weiter, Enter = auflösen,
                    R = richtig, F = falsch (nachdem ein Team gebuzzert hat)
     Ohne Vokale:   Leertaste = Lösung bzw. nächstes Rätsel, R = richtig, F = falsch
   Fernseher
     Win + P „Erweitern“, im Spiel „TV-Fenster“ antippen, das Fenster auf den
     Fernseher ziehen und dort „Vollbild“ antippen.
   ========================================================================= */

/* ===== EINSTELLUNGEN – hier anpassen ===================================== */
const CONFIG = {
  // Vorgabe für die Startseite, dort lassen sich Anzahl (1 bis 4) und Namen ändern.
  // Team 1 hat Buzzer 1, Team 2 Buzzer 2 usw.
  teams: ['Team 1', 'Team 2', 'Team 3', 'Team 4'],

  // Runden und Reihenfolge: 'conn' Verbindungen, 'seq' Fortsetzungen, 'wall' Die Wand, 'vow' Ohne Vokale
  rounds: ['conn', 'seq', 'wall', 'vow'],

  clueSeconds: 40,    // Zeit je Frage in Verbindungen und Fortsetzungen (0 = ohne Timer)
  wallSeconds: 150,   // Zeit je Wand (0 = ohne Timer)
  wallLives: 3,       // Fehlversuche an der Wand, sobald zwei Gruppen gefunden sind
  vowelSeconds: 120,  // Zeit für die ganze Runde „Ohne Vokale“ (0 = ohne Timer)

  showAnswers: true,  // Lösungen in der Steuerung zeigen (false, wenn der Bildschirm nur gespiegelt wird)
  sound: true,        // Töne an/aus

  // Tasten der Buzzer für Team 1–4 (Werte von KeyboardEvent.key)
  buzzerKeys: ['1', '2', '3', '4'],
};
