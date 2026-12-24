/* ===== FRAGEN – hier eigene Fragen eintragen ===============================
   conn  Verbindungen:  c = 4 Hinweise (schwer → leicht), a = die Verbindung
   seq   Fortsetzungen: c = 4 Glieder (das 4. ist die Lösung), a = Erklärung
   wall  Wände:         je Team eine Wand; g = 4 Gruppen mit c = 4 Begriffen und a = Verbindung
   vow   Ohne Vokale:   cat = Kategorie, items = Begriffe (Vokale fallen automatisch weg)
   Gespielt wird in der Reihenfolge, in der die Fragen hier stehen.
   ========================================================================= */
const QUESTIONS = {
  conn: [
    {c: ['Melbourne', 'Kalkutta', 'Rio de Janeiro', 'Bonn'], a: 'Ehemalige Hauptstädte'},
    {c: ['Mistral', 'Bora', 'Föhn', 'Passat'], a: 'Winde'},
    {c: ['Boykott', 'Cardigan', 'Guillotine', 'Sandwich'], a: 'Nach Personen benannt'},
    {c: ['Vixen', 'Cupid', 'Donner', 'Rudolph'], a: 'Rentiere des Weihnachtsmanns'},
    {c: ['Läufer', 'Springer', 'Turm', 'Dame'], a: 'Schachfiguren'},
    {c: ['Wien', 'Bremen', 'Hamburg', 'Berlin'], a: 'Städte, die zugleich Bundesländer sind'},
  ],
  seq: [
    {c: ['Venus', 'Erde', 'Mars', 'Jupiter'], a: 'Planeten, von der Sonne aus gezählt'},
    {c: ['M', 'D', 'M', 'D'], a: 'Montag, Dienstag, Mittwoch, Donnerstag'},
    {c: ['Sopran', 'Alt', 'Tenor', 'Bass'], a: 'Stimmlagen, von hoch nach tief'},
    {c: ['Sydney 2000', 'Athen 2004', 'Peking 2008', 'London 2012'], a: 'Olympische Sommerspiele'},
    {c: ['Schröder', 'Merkel', 'Scholz', 'Merz'], a: 'Bundeskanzler seit 1998'},
    {c: ['Wasserstoff', 'Helium', 'Lithium', 'Beryllium'], a: 'Periodensystem, Ordnungszahl 1 bis 4'},
  ],
  wall: [
    {g: [
      {c: ['Pudel', 'Dackel', 'Mops', 'Dogge'], a: 'Hunderassen'},
      {c: ['Boxer', 'Slip', 'Tanga', 'Hipster'], a: 'Unterhosen'},
      {c: ['Tango', 'Samba', 'Walzer', 'Polka'], a: 'Tänze'},
      {c: ['Python', 'Java', 'Ruby', 'Swift'], a: 'Programmiersprachen'},
    ]},
    {g: [
      {c: ['Snickers', 'Twix', 'Bounty', 'Mars'], a: 'Schokoriegel'},
      {c: ['Jupiter', 'Venus', 'Minerva', 'Merkur'], a: 'Römische Götter'},
      {c: ['Elbe', 'Weser', 'Ems', 'Main'], a: 'Flüsse in Deutschland'},
      {c: ['Mühle', 'Dame', 'Halma', 'Risiko'], a: 'Brettspiele'},
    ]},
    {g: [
      {c: ['John', 'Paul', 'George', 'Ringo'], a: 'Vornamen der Beatles'},
      {c: ['Leo', 'Pius', 'Benedikt', 'Franziskus'], a: 'Papstnamen'},
      {c: ['Widder', 'Stier', 'Waage', 'Krebs'], a: 'Sternzeichen'},
      {c: ['Hummer', 'Garnele', 'Languste', 'Krabbe'], a: 'Krebstiere'},
    ]},
    {g: [
      {c: ['Fuß', 'Hand', 'Feder', 'Völker'], a: '… + ball'},
      {c: ['Knie', 'Ellbogen', 'Nase', 'Schulter'], a: 'Körperteile'},
      {c: ['Rapunzel', 'Rumpelstilzchen', 'Dornröschen', 'Aschenputtel'], a: 'Märchen der Brüder Grimm'},
      {c: ['Kopf', 'Eisberg', 'Kartoffel', 'Nudel'], a: '… + salat'},
    ]},
  ],
  vow: [
    {cat: 'Deutsche Bundesländer', items: ['Nordrhein-Westfalen', 'Mecklenburg-Vorpommern', 'Baden-Württemberg', 'Schleswig-Holstein']},
    {cat: 'Weihnachtslieder', items: ['Stille Nacht', 'O Tannenbaum', 'Alle Jahre wieder', 'Leise rieselt der Schnee']},
    {cat: 'Filme von Steven Spielberg', items: ['Der weiße Hai', 'Jurassic Park', 'Schindlers Liste', 'Der Soldat James Ryan']},
    {cat: 'Komponisten', items: ['Ludwig van Beethoven', 'Johann Sebastian Bach', 'Wolfgang Amadeus Mozart', 'Richard Wagner']},
  ],
};
