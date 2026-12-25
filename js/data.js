'use strict';
const TYP = { fakt: ['Fakt', 'C'], meme: ['Meme', 'M'], caps: ['CAPS', 'R'], tech: ['Technik', 'B'], gef: ['Gefühl', 'N'] };
const STT = { stun: ['Gesperrt', 'R'], nt: ['NT', 'M'], burn: ['Flame', 'O'], regen: ['Regen.', 'N'], up: ['ST+', 'y'], down: ['ST-', 'd'], hard: ['DF+', 'C'], soft: ['DF-', 'o'], fast: ['TP+', 'w'], slow: ['30FPS', 'b'], imm: ['Ironie', 'M'], warn: ['Verwarnt', 'y'], guard: ['Abwehr', 'g'] };
const BAD = ['stun', 'nt', 'burn', 'down', 'soft', 'slow', 'warn'];

/* ---------- Items. use: im Kampf, menu: auch draußen ---------- */
const IT = {
  pn: { n: 'Check PN', d: 'Heilt 45% Nerven. In der PN steht: „Kopf hoch.“', p: 30, tgt: 'ally', heal: .45, menu: 1 },
  pnx: { n: 'Check PN (dringend)', d: 'Heilt alle Nerven. Mit drei Ausrufezeichen.', p: 140, tgt: 'ally', heal: 1, menu: 1 },
  kaffee: { n: 'Redaktionskaffee', d: 'Stellt 50% Bandbreite her. Seit 1993 in der Kanne.', p: 60, tgt: 'ally', mp: .5, menu: 1 },
  f5: { n: 'F5-Taste', d: 'Lädt ein umgekipptes Mitglied neu.', p: 90, tgt: 'dead', rev: .5, menu: 1 },
  nt: { n: 'NT', d: 'Kein Text. Gegner kann 3 Runden keine Zauber wirken.', p: 45, tgt: 'one', fx: [['nt', 3, 1]] },
  plus1: { n: '+1', d: 'Beschwört den Golem des Konsenses.', p: 220, tgt: 'self', sp: 'golem' },
  screenshot: { n: 'Screenshot der Regeln', d: 'Sperrt Mods für eine Runde. Beweise sind ihre Schwäche.', p: 180, tgt: 'one', sp: 'screenshot' },
  burger: { n: 'Burger des Ricks', d: 'Stärke rauf, Intellekt runter. Schmeckt nach Risiko.', p: 70, tgt: 'ally', sp: 'burger' },
  sticker: { n: 'Elon-Sticker', d: '„I bought this car before Elon went crazy“. Löscht negative Buffs der ganzen Gruppe.', p: 80, tgt: 'party', sp: 'sticker' },
  amboss: { n: 'Amboss', d: 'Schwer und nutzlos. Du trägst ihn trotzdem.', p: 0, junk: 1 },
  scherbe: { n: 'Amboss-Scherbe', d: 'Einmalangriff. Der Amboss hat endlich einen Zweck.', p: 160, tgt: 'one', sp: 'scherbe' },
  popcorn: { n: 'Popcorn', d: 'Für die besten Threads. Alle Gegner fangen Flame.', p: 75, tgt: 'all', fx: [['burn', 3, 1]] },
  edit: { n: 'Edit-Button', d: 'Garantierte Flucht. Der Beitrag war nie da.', p: 50, tgt: 'self', sp: 'flee' },
  // Schlüsselgegenstände
  talisman: { n: 'KHADD-Talisman', d: 'Vertreibt Trolle. Im Menü an- und ausschaltbar.', key: 1, sp: 'talisman' },
  konsole: { n: 'Konsole der Wahrheit', d: 'Enthüllt Fakes. Im Kampf: Fakes verlieren die Maske. Verbraucht sich nicht.', key: 1, tgt: 'all', sp: 'konsole' },
  tv8k: { n: '8K-TV', d: 'Teuer. Sinnlos. Zeigt dieses Spiel in 320x240, aber gestochen scharf.', p: 8888, key: 1 },
  karte: { n: 'Quizkarte', d: 'Drei davon ergeben eine Anmeldung zum Pubquiz.', key: 1 }, uhr: { n: 'Goldene Kuckucksuhr', d: 'Schweizer Wertanlage. Ruft jede Stunde „Rendite!“', key: 1 },
  kondi: { n: 'Kondensator 47µF', d: 'Klein, rund, unersetzlich.', key: 1 }, overlay: { n: 'Vectrex-Overlay', d: 'Eine bunte Plastikfolie. Sammler weinen beim Anblick.', key: 1 },
  klick: { n: 'Nasser Klick', d: 'Aus dem Brunnen gefischt. Kann nichts, bringt nichts, tropft.', key: 1 },
  bun: { n: 'Brioche-Bun', d: 'Weich wie ein Kompromiss.', key: 1 }, patty: { n: 'Patty (dry aged)', d: 'Länger gereift als jeder Ankündigungsthread.', key: 1 }, sosse: { n: 'Geheime Soße', d: 'Im Cheat-Menü freigeschaltet.', key: 1 },
  album: { n: 'Babymetal-Album', d: 'Das neue. Es vibriert leicht.', key: 1 }, trailer: { n: 'Verlorener Trailer', d: '„In a world...“ Mehr ist nicht erhalten.', key: 1 },
  teil: { n: 'Seite des Designdokuments', d: 'Eine von fünf. Kaffeeflecken inklusive.', key: 1 }, spaten: { n: 'Necro-Tastatur', d: 'Belebt alte Threads. Erlaubt ist das nicht.', key: 1 }, captcha: { n: 'Captcha-Siegel', d: 'Amtlich bestätigt: kein Roboter.', key: 1 },
  controller: { n: 'Xbox-Controller', d: 'Batterien nicht enthalten. Natürlich nicht.', key: 1 }, urkunde: { n: 'Geburtsurkunde', d: 'Jahrgang 1988. Beglaubigt, gestempelt, laminiert.', key: 1 }, folie: { n: 'Rolle Alufolie', d: 'Extra stark, gegen extra starke Strahlen.', key: 1 }, tuch: { n: 'Stofftaschentuch', d: 'Bestickt mit „Alles gut“. Es ist nicht alles gut.', key: 1 },
  glas: { n: 'Glas (halb)', d: 'Halb was? Genau das ist die Frage.', key: 1 }, ordner: { n: 'Beschwerdeordner', d: 'Band 14 von 88. (Band 88 gehört nicht lion88.)', key: 1 }, zapf: { n: 'Zapfhahn', d: 'Messing. Bayerisches Kulturgut.', key: 1 }, hutband: { n: 'Hutband', d: 'Es flüstert.', key: 1 }
};
/* ---------- Ausrüstung: st in df tp hp, imm: Schutz ---------- */
const EQ = {
  w0: { n: 'Tippfinger', s: 'w', st: 0, d: 'Einer links, einer rechts.' }, w1: { n: 'Gummitastatur', s: 'w', st: 4, in: 2, p: 90, d: 'Leise, nass abwischbar, würdelos.' }, w2: { n: 'Kabelmaus', s: 'w', st: 8, in: 4, p: 240, d: 'Kreist beim Schwingen.' }, w3: { n: 'Mechanische Tastatur', s: 'w', st: 13, in: 8, p: 560, d: 'Der Lärm allein macht Schaden.' },
  w4: { n: 'Arcade-Stick', s: 'w', st: 19, in: 10, p: 1000, d: 'Sanwa-Teile. Musst du allen erzählen.' }, w5: { n: 'Röhrenmonitor am Seil', s: 'w', st: 26, in: 13, p: 1700, d: '21 Zoll. 32 Kilo. Null Reue.' }, w6: { n: 'Banhammer (Replik)', s: 'w', st: 34, in: 18, p: 2600, d: 'Nicht für den echten Gebrauch. Zwinker.' }, w7: { n: 'Heft 1 (in Folie)', s: 'w', st: 42, in: 28, d: 'Die Erstausgabe. Gerollt ist sie eine Waffe.' },
  a0: { n: 'Schlabbershirt', s: 'a', df: 0, d: 'Größe: egal.' }, a1: { n: 'Forentreffen-Shirt', s: 'a', df: 4, p: 80, d: '„Ich war dabei“ (als Einziger).' }, a2: { n: 'Dickes Fell', s: 'a', df: 8, p: 220, d: 'Pflicht ab dem zweiten Posting.' }, a3: { n: 'Signatur-Mantel', s: 'a', df: 13, hp: 15, p: 520, d: 'Voller Zitate, die niemand liest.' },
  a4: { n: 'Collector’s Steelbook', s: 'a', df: 19, hp: 25, p: 950, d: 'Leicht eingedellt. Preis bleibt.' }, a5: { n: 'Server-Rack-Rüstung', s: 'a', df: 26, hp: 40, p: 1600, d: 'Wärmt im Winter und auch sonst.' }, a6: { n: 'Mod-Robe (Restposten)', s: 'a', df: 34, hp: 60, p: 2500, d: 'Riecht nach Verantwortung.' },
  z1: { n: 'Energy-Drink', s: 'z', tp: 5, p: 150, d: 'Tempo. Und Herzrasen.' }, z2: { n: 'Lesebrille', s: 'z', in: 7, p: 260, d: 'Wer liest, ist im Vorteil. Wäre.' }, z3: { n: 'Ohrstöpsel', s: 'z', df: 4, imm: 'nt', p: 400, d: 'Schützt vor NT.' }, z4: { n: 'Asbest-Handschuhe', s: 'z', st: 5, imm: 'burn', p: 480, d: 'Schützt vor Flame.' },
  z5: { n: 'VRR-Abzeichen', s: 'z', tp: 9, imm: 'slow', p: 800, d: 'Schützt vor 30 FPS.' }, z6: { n: 'Moderationsausweis', s: 'z', df: 8, imm: 'stun', p: 1800, d: 'Abgelaufen 2004. Schützt vor Sperren.' }, z7: { n: 'Tinfoil-Diadem', s: 'z', in: 12, tp: 4, d: 'KO hat es selbst gefaltet.' }, z8: { n: 'Hut (Leihgabe)', s: 'z', st: 10, in: 10, tp: 5, d: 'Von McDee. Er trägt darunter noch einen.' }
};
const EST = { st: 'Stärke', in: 'Intellekt', df: 'Fell', tp: 'Tempo', hp: 'Nerven' };

/* ---------- Fähigkeiten. ph: nutzt Stärke statt Intellekt ---------- */
const SK = {
  hit: { n: 'Angriff', ph: 1, pow: 1, tgt: 'one' },
  offtopic: { n: 'Off-Topic-Schlag', mp: 4, ty: 'meme', pow: 1.5, tgt: 'one', fx: [['stun', 1, .3]], d: 'Verwirrt per Themenwechsel. Kann sperren.', l: ['Apropos: Habt ihr schon gegessen?', 'Ganz andere Frage: Welcher Rasenmäher?', 'Das erinnert mich an meinen Umzug 2003!'] },
  ironie: { n: 'Ironie-Resistenz', mp: 8, tgt: 'party', fx: [['imm', 3, 1], ['hard', 3, 1]], d: 'Gruppe: immun gegen Schwächungen, DF+.', l: ['Ja nee, ist klar.', 'Wow. Ganz. Toll. Gemacht.'] },
  report: { n: 'Report to Mod', mp: 12, ty: 'fakt', pow: 2.1, tgt: 'one', sp: 'report', d: 'Starker Treffer, kann Gegner sofort entfernen. Bei Mods: schwierig.', l: ['Ich habe das mal gemeldet.'] },
  wall: { n: 'Wall of Text', mp: 14, ty: 'fakt', pow: 1.25, tgt: 'all', d: 'Ein Absatz. 9000 Zeichen. Trifft alle.', l: ['Also erstens muss man da historisch viel weiter ausholen...'] },
  necro: { n: 'Thread Necromancy', mp: 16, ty: 'gef', pow: 1.6, tgt: 'all', sp: 'necro', d: 'Belebt ein Mitglied, oder ein alter Thread trifft alle.', l: ['ERHEBE DICH, THREAD VON 2006!'] },
  urpost: { n: 'Ursprungsposting', mp: 20, ty: 'fakt', pow: 3, tgt: 'one', d: 'Zurück zum Thema. Es tut weh.', l: ['Um auf das URSPRUNGSPOSTING zurückzukommen!'] },
  orakel: { n: 'Google-Orakel', mp: 3, tgt: 'all', sp: 'orakel', fx: [['soft', 3, 1]], d: 'Enthüllt Schwächen aller Gegner, DF-.', l: ['Ich hab das kurz gegoogelt.', 'Die KI sagt, du bist schwach gegen...'] },
  quelle: { n: 'Quelle: Wikipedia', mp: 5, ty: 'fakt', pow: 1.75, tgt: 'one', d: 'Belegt. Mit Fußnote.', l: ['Siehe Abschnitt „Kontroversen“.'] },
  ki: { n: 'KI-Zusammenfassung', mp: 13, ty: 'tech', pow: 1.35, tgt: 'all', sp: 'ki', d: 'Trifft alle. Kann halluzinieren.', l: ['Hier sind fünf Gründe, warum du verlierst:'] },
  aktuell: { n: 'Genau genommen...', mp: 11, ty: 'fakt', pow: 2.2, tgt: 'one', fx: [['nt', 2, .8]], d: 'Besserwissen, das sprachlos macht.', l: ['Genau genommen ist das ja falsch.'] },
  kreuz: { n: 'Veganer Kreuzzug', mp: 9, ty: 'gef', pow: 1.1, tgt: 'all', fx: [['down', 3, .7]], d: 'Moralische Wucht. Senkt Stärke.', l: ['Wisst ihr eigentlich, was in dem Burger ist?!'] },
  tofu: { n: 'Tofu teilen', mp: 6, tgt: 'ally', heal: 1.5, d: 'Heilt ein Mitglied. Ob es will oder nicht.', l: ['Schmeckt wie Hühnchen! Also: nach nichts.'] },
  regal: { n: 'Sammlerregal', mp: 10, ty: 'tech', pow: 1.9, tgt: 'lane', d: '43 Konsolen fallen auf eine ganze Reihe.', l: ['Vorsicht, das ist ein PAL-Modell!'] },
  kante: { n: 'Klare Kante', mp: 15, tgt: 'party', fx: [['regen', 4, 1], ['up', 3, 1]], d: 'Gruppe regeneriert und wird stärker.', l: ['Klarer Kopf, klare Kante!'] },
  shred: { n: 'Babymetal-Shred', mp: 9, ty: 'caps', pow: 1.2, tgt: 'all', d: 'Trifft alle. In E-Moll und Kawaii.', l: ['GIMME CHOCOLATE!!', 'Drei Finger hoch, Fuchsgruß!'] },
  argument: { n: 'Vernünftiges Argument', mp: 5, ty: 'fakt', pow: 1.7, tgt: 'one', d: 'Sachlich. Respektvoll. Vernichtend.', l: ['Ich verstehe deinen Punkt, aber...'] },
  meme: { n: 'Meme-Notausgang', mp: 9, ty: 'meme', pow: 2.4, tgt: 'one', d: 'Wenn die Argumente ausgehen.', l: ['*postet wortlos ein Bild*'] },
  zugabe: { n: 'Zugabe!', mp: 14, tgt: 'party', fx: [['up', 4, 1], ['fast', 4, 1]], d: 'Gruppe: ST+ und TP+.', l: ['ONE MORE SONG!'] },
  bash: { n: 'Burger-Bash', mp: 4, ph: 1, pow: 1.9, tgt: 'one', d: 'Ein Doppel-Whopp auf die Zwölf.', l: ['Medium rare, mitten ins Gesicht!'] },
  wertung: { n: 'Testwertung: 58%', mp: 7, ty: 'gef', pow: 1.2, tgt: 'one', fx: [['soft', 3, 1], ['down', 3, 1]], d: 'Schwächt DF und ST. Der Kommentarbereich brennt.', l: ['Solide Ansätze, aber: 58%.'] },
  extra: { n: 'Extra-Patty', mp: 8, tgt: 'ally', heal: 2, d: 'Heilt kräftig. Ernährungsberater hassen es.', l: ['Iss. Du siehst nach Tofu aus.'] },
  whopp: { n: 'Rosenheimer Rundumschlag', mp: 14, ph: 1, pow: 1.7, tgt: 'all', d: 'Trifft alle. Mit Pommes.', l: ['Einmal für alle, mit allem!'] },
  vibes: { n: 'Good-Vibes-Wave', mp: 9, tgt: 'party', heal: 1.1, d: 'Heilt die ganze Gruppe.', l: ['Leute. Ihr seid super. Ehrlich.'] },
  giga: { n: 'Nostalgie-Flash', mp: 6, ty: 'gef', pow: 1.7, tgt: 'one', d: 'Weißt du noch, damals im Musikfernsehen?', l: ['Früher lief das nachts um halb zwei!'] },
  umarmung: { n: 'Gruppenumarmung', mp: 12, tgt: 'party', heal: .8, clear: 1, fx: [['regen', 3, 1]], d: 'Heilt, reinigt, regeneriert.', l: ['Kommt mal alle her.'] },
  sketch: { n: 'Studio-Sketch', mp: 13, ty: 'meme', pow: 1.4, tgt: 'all', fx: [['stun', 1, .35]], d: 'Trifft alle, kann sperren.', l: ['*zieht sich ein Kostüm an*'] },
  kong: { n: 'Nicht-Kong-Schrei', mp: 7, ty: 'caps', pow: 1, tgt: 'all', fx: [['stun', 1, .25]], d: 'Trifft alle, kann sperren.', l: ['DAS IST NICHT KONG!'] },
  fasswurf: { n: 'Fass werfen', mp: 6, ph: 1, pow: 1.6, tgt: 'lane', d: 'Rollt durch eine ganze Reihe.', l: ['Das Fass ist auch nicht von Kong!'] },
  brust: { n: 'Brusttrommeln', mp: 6, tgt: 'self', fx: [['up', 5, 1], ['hard', 5, 1]], d: 'Selbst: ST+ und DF+.', l: ['So würde Kong das machen. Bin ich aber nicht.'] },
  immernoch: { n: 'IMMER NOCH nicht Kong', mp: 15, ty: 'caps', pow: 2.9, tgt: 'one', d: 'Alle Enttäuschung in einem Ruf.', l: ['DAS! IST! IMMER! NOCH! NICHT! KONG!'] },
  gmuat: { n: 'Gmiatlichkeit', mp: 7, tgt: 'party', fx: [['hard', 4, 1]], heal: .4, d: 'Gruppe: DF+ und etwas Heilung.', l: ['Jetzt hock di halt erst amoi hi.'] },
  krug: { n: 'Maßkrug-Schwinger', mp: 5, ph: 1, pow: 1.8, tgt: 'one', fx: [['stun', 1, .2]], d: 'Oans, zwoa, drüber.', l: ['Hoppala.'] },
  brotzeit: { n: 'Brotzeit', mp: 12, tgt: 'party', heal: 1.4, d: 'Heilt alle. Mit Obazda.', l: ['Mit leerem Magen diskutiert ma ned.'] },
  urgestein: { n: 'Urgestein', mp: 12, tgt: 'self', sh: 2.5, fx: [['hard', 5, 1]], d: 'Selbst: Schild und DF+. Seit 1999 unbewegt.', l: ['I war scho do, da war des no a Mailingliste.'] },
  loet: { n: 'Lötkolben', mp: 5, ty: 'tech', pow: 1.6, tgt: 'one', fx: [['burn', 3, .6]], d: 'Heiß. Setzt Gegner in Flame.', l: ['Das wird jetzt kurz warm.'] },
  repar: { n: 'Reparieren', mp: 6, tgt: 'ally', heal: 1.6, d: 'Heilt ein Mitglied. Zwei Schrauben bleiben übrig.', l: ['Die Schraube brauchst du nicht.'] },
  modchip: { n: 'Modchip', mp: 8, tgt: 'ally', fx: [['up', 4, 1], ['fast', 4, 1]], d: 'Ein Mitglied: ST+ und TP+. Garantie weg.', l: ['Jetzt läufst du auch mit Importen.'] },
  eigenbau: { n: 'Eigenbau-Kanone', mp: 15, ty: 'tech', pow: 1.75, tgt: 'all', d: 'Trifft alle. Pläne gibt es im Thread.', l: ['Das war mal ein Toaster.'] },
  // Gegner
  gsmall: { n: 'Provokation', ty: 'gef', pow: 1.3, tgt: 'one', l: ['Heul doch.', 'Du nimmst das ja viel zu ernst.'] }, spam: { n: 'Spam-Salve', ty: 'tech', pow: .8, tgt: 'all', l: ['HEISSE GRAFIKKARTEN IN DEINER NÄHE!'] }, link: { n: 'Toter Link', ty: 'tech', pow: 1.4, tgt: 'one', l: ['Klick hier. Vertrau mir.'] },
  whatabout: { n: 'Whataboutism', ty: 'gef', pow: 1.2, tgt: 'one', fx: [['down', 3, .6]], l: ['Und was ist mit den anderen?!'] }, parole: { n: 'Parole', ty: 'caps', pow: .9, tgt: 'all', l: ['FRÜHER WAR ALLES FRÜHER!'] }, flame: { n: 'Flame', ty: 'caps', pow: 1.2, tgt: 'one', fx: [['burn', 3, .7]], l: ['Deine Lieblingskonsole ist ein Toaster!'] },
  umfallen: { n: 'Umfallen', ph: 1, pow: 1.8, tgt: 'one', l: ['...', '*klonk*'] }, rosten: { n: 'Rosten', tgt: 'self', fx: [['hard', 4, 1]], l: ['*rostet bedeutungsvoll*'] }, khaddy: { n: 'KHADDEN', ty: 'meme', pow: 1.5, tgt: 'one', l: ['KHADD!', 'KHAAAADD!'] }, khaddall: { n: 'Mega-KHADD', ty: 'meme', pow: 1, tgt: 'all', fx: [['slow', 2, .4]], l: ['K! H! A! D! D!'] },
  zitat: { n: 'Vollzitat', ty: 'fakt', pow: 1.3, tgt: 'one', fx: [['slow', 3, .5]], l: ['> > > > Zitat > > > Zitat'] }, stoehn: { n: 'Altes Leid', ty: 'gef', pow: .9, tgt: 'all', l: ['Hat jemand... eine Lösung... gefunden...?'] }, gheal: { n: 'Selbstlob', tgt: 'self', heal: 1.2, l: ['Bester Beitrag im Thread. Meiner.'] }, gbuff: { n: 'Zweitaccount', tgt: 'party', fx: [['up', 3, 1]], l: ['Sehe ich genauso wie ich!'] },
  biss: { n: 'Schnapper', ph: 1, pow: 1.4, tgt: 'one', l: ['Schnapp!'] }, runter: { n: 'Letzter Preis?', ty: 'gef', pow: 1.3, tgt: 'one', fx: [['soft', 3, .7]], l: ['Was letzte Preis? Bin in 5 Minuten da.'] }, konter: { n: 'Besserwissen', ty: 'fakt', pow: 1.5, tgt: 'one', l: ['Das Original war besser. Immer.'] }, ntcast: { n: 'NT', tgt: 'one', fx: [['nt', 2, .8]], l: ['nt', '.'] }, captcha: { n: 'Captcha', ty: 'tech', pow: 1.1, tgt: 'one', fx: [['stun', 1, .4]], l: ['Wähle alle Bilder mit Ampeln.'] }, fass: { n: 'Fasswurf', ph: 1, pow: 1.2, tgt: 'one', l: ['*wirft ein Fass, sichtlich nicht Kong*'] }, lag: { n: 'Ladebalken', ty: 'tech', pow: .8, tgt: 'all', fx: [['slow', 3, .5]], l: ['Bitte warten... 99%'] }, vier: { n: '404', ty: 'tech', pow: 1.6, tgt: 'one', fx: [['nt', 1, .5]], l: ['Angriff nicht gefunden. Trotzdem aua.'] },
  // Mods
  punkt: { n: 'Ermahnung', ty: 'fakt', pow: 1, tgt: 'one', l: ['Bitte beim Thema bleiben.', 'Ich lese hier mit.'] },
  quizfrage: { n: 'Pubquiz-Frage', sp: 'quiz', tgt: 'self' }, zombies: { n: 'Zombie-Minions', sp: 'minions', tgt: 'self', l: ['Steht auf, meine Stammtischfreunde!'] }, bierkrug: { n: 'Letzte Runde', ph: 1, pow: 1.3, tgt: 'one', mark: 'lane', l: ['LETZTE RUNDE!'] },
  laser: { n: 'Tesla-Laser', ty: 'tech', pow: 1.9, tgt: 'one', mark: 'lane2', l: ['ZAAAAP! Null auf hundert in deinem Gesicht!'] }, charger: { n: 'Supercharger-Schild', tgt: 'self', sh: 2.6, l: ['Ich lade kurz. Zwanzig Minuten auf 80 Prozent.'] }, autopilot: { n: 'Autopilot', ph: 1, pow: .85, tgt: 'all', l: ['Hände vom Lenkrad! Ups.'] },
  law: { n: 'Law-Judgement', ty: 'fakt', pow: 1.9, tgt: 'one', sp: 'law', l: ['Im Namen des Forums: SCHULDIG!'] }, indien: { n: 'Indien-Segen', tgt: 'self', heal: 2.2, fx: [['regen', 3, 1], ['hard', 3, 1]], l: ['Das erinnert mich an meine Indienreise...', 'Ich habe 1.400 Fotos. Setzt euch.'] }, klage: { n: 'Sammelklage', ty: 'fakt', pow: 1, tgt: 'all', mark: 'col', l: ['Ihr seid ALLE angeklagt!'] },
  regelwerk: { n: 'Kleinkariertes Regelwerk', sp: 'regel', tgt: 'self' }, hagel: { n: 'Paragraphen-Hagel', ty: 'fakt', pow: 1.25, tgt: 'all', mark: 'check', l: ['§1! §2! §2a! §2b Absatz 3!'] },
  boost: { n: 'Technikboost', tgt: 'self', fx: [['up', 4, 1], ['fast', 4, 1]], l: ['Neue Grafikkarte. Läuft.'] }, fps: { n: '60-FPS-Debuff', ty: 'tech', pow: .7, tgt: 'all', fx: [['slow', 3, .85]], l: ['Ihr lauft ab jetzt in 30. Ich nicht.'] }, frame: { n: 'Frametime-Spike', ty: 'tech', pow: 1.7, tgt: 'one', mark: 'cross', l: ['Merkt ihr das? DAS ist ein Ruckler!'] },
  zu: { n: 'Thread geschlossen', sp: 'zu', tgt: 'self' }, verwarnt: { n: 'User verwarnt', sp: 'verwarnt', tgt: 'one' }, geloescht: { n: 'Beitrag gelöscht', sp: 'geloescht', tgt: 'self' },
  // Endboss
  verschoben: { n: 'Release verschoben', sp: 'verschoben', tgt: 'self' }, hype: { n: 'Hype-Zug', ty: 'caps', pow: 1.2, tgt: 'all', mark: 'lane2', l: ['TSCHU TSCHUUU!'] }, teaser: { n: 'Teaser-Trailer', ty: 'meme', pow: 1.2, tgt: 'all', fx: [['soft', 3, .5]], l: ['Nur gerenderte Szenen. Kein Gameplay.'] }, bald: { n: '„Kommt bald“', ty: 'gef', pow: 2, tgt: 'one', l: ['Kommt bald™.'] }, beta: { n: 'Geschlossene Beta', tgt: 'self', heal: 1.4, sh: 1, l: ['Ihr habt leider keinen Key erhalten.'] }
};
/* ---------- Gruppe: Werte hp st in df tp mp ---------- */
const MEM = {
  hero: { r: 'Newbie', m: [1.1, 1, 1, 1, 1, 1], sk: [['offtopic', 1], ['ironie', 3], ['report', 5], ['wall', 9], ['urpost', 15]] },
  pfombo: { r: 'Stimmungskanone', m: [1, .8, 1.1, .95, 1.05, 1.2], sk: [['vibes', 1], ['giga', 2], ['umarmung', 9], ['sketch', 14]] },
  snatcher: { r: 'Affenexperte', m: [1.2, 1.2, .8, 1, .95, .8], sk: [['kong', 1], ['fasswurf', 4], ['brust', 8], ['immernoch', 14]] },
  edge: { r: 'Straight-Edge-Paladin', m: [1.1, 1, 1, 1.2, .9, 1], sk: [['kreuz', 1], ['tofu', 1], ['regal', 9], ['kante', 14]] },
  fs: { r: 'Google-Wizard', m: [.85, .7, 1.35, .8, 1.1, 1.3], sk: [['orakel', 1], ['quelle', 1], ['ki', 8], ['aktuell', 14]] },
  side: { r: 'Bastler', m: [1, 1, 1.1, 1, 1, 1], sk: [['loet', 1], ['repar', 1], ['modchip', 9], ['eigenbau', 15]] },
  derrick: { r: 'Redakteur', m: [1.25, 1.3, .7, 1.05, .85, .8], sk: [['bash', 1], ['wertung', 1], ['extra', 9], ['whopp', 14]] },
  bomber: { r: 'Urgestein', m: [1.45, 1.1, .8, 1.3, .7, .9], sk: [['gmuat', 1], ['krug', 1], ['brotzeit', 10], ['urgestein', 15]] },
  pez: { r: 'Vernunftmetaller', m: [1, 1, 1.2, .95, 1.1, 1.1], sk: [['shred', 1], ['argument', 1], ['meme', 9], ['zugabe', 14]] }
};
// Bis Stufe 29 sinkt die Accountnummer fließend auf 196, danach je Stufe ein fester Schritt: 10er, unter 50 5er, unter 10 1er
const FEIN = []; for (let n = 190; n > 0; n -= n > 50 ? 10 : n > 10 ? 5 : 1) FEIN.push(n);
const FLV = 29, MAXLV = FLV + FEIN.length;
const xpAlt = l => Math.round(22 * Math.pow(l, 1.75)), xpFor = l => l < FLV ? xpAlt(l) : 2200 + 50 * (l - FLV); // für l -> l+1
const kraft = () => S.lv <= FLV ? S.lv : FLV + (S.lv - FLV) * .2; // Kampfwerte wachsen in den Feinschritten nur langsam
function acct() { if (!S) return 59979; if (S.lv > FLV) return FEIN[Math.min(S.lv, MAXLV) - FLV - 1]; const p = (S.lv - 1 + (S.lv === FLV ? 0 : S.xp / xpFor(S.lv))) / FLV; return Math.round(59979 * Math.pow(1 - p, 1.7)); }
function stats(k) {
  const m = MEM[k].m, L = kraft(), e = S.mem[k].eq, o = { hp: (38 + 15 * L) * m[0], st: (8 + 2.3 * L) * m[1], in: (8 + 2.3 * L) * m[2], df: (6 + 1.7 * L) * m[3], tp: (9 + .7 * L) * m[4], mp: (16 + 3.6 * L) * m[5] };
  for (const s of 'waz') if (e[s]) for (const q in EST) o[q] += EQ[e[s]][q] || 0;
  for (const q in o) o[q] = Math.round(o[q]); return o;
}
const skillsOf = k => MEM[k].sk.filter(s => s[1] <= S.lv).map(s => s[0]).concat(k === 'hero' && S.f.necro ? ['necro'] : []);
const nameOf = k => k === 'hero' ? S.name : NPC[k].n;
const lookOf = k => k === 'hero' ? heroLook() : NPC[k].spr;

/* ---------- Gegner: Multiplikatoren hp st in df tp ---------- */
const EN = {
  grussbot: { n: 'Grußbot', art: 'bot', m: [.8, .8, .8, .9, .9], weak: 'fakt', res: 'gef', sk: [['hit', 3], ['link', 2]], say: ['Hallo Freund! Toller Beitrag!', 'Ich stimme zu! Wo kann ich mehr erfahren?', 'Mein Onkel verdient 9000 am Tag!'], tag: 'bot' },
  spambot: { n: 'Spambot', art: 'bot|B=R,R=y', m: [.95, .8, 1.05, 1, 1], weak: 'tech', res: 'gef', sk: [['hit', 2], ['spam', 2], ['link', 2]], say: ['ANGEBOT ENDET IN 00:00:03!', 'Dieser Kampf wird präsentiert von: Kredit.', 'Abmelden? Nicht gefunden.'], tag: 'bot' },
  scalper: { n: 'Scalper-Bot', art: 'bot|B=y,g=O,d=o', m: [1.1, 1.1, 1, 1.1, 1.3], weak: 'gef', res: 'tech', sk: [['hit', 3], ['runter', 2], ['spam', 1]], say: ['Ausverkauft. Bei mir: doppelt.', 'Ich war schneller. Ich bin immer schneller.'], tag: 'bot' },
  kibot: { n: 'KI-Bot', art: 'bot|B=M,g=w,R=C', m: [1.1, .8, 1.35, 1, 1.1], weak: 'meme', res: 'fakt', sk: [['captcha', 2], ['zitat', 2], ['lag', 1], ['gheal', 1]], say: ['Gute Frage! Lass uns das Schritt für Schritt verlieren.', 'Als Gegner habe ich keine eigene Meinung.', 'Du hast völlig recht. Ich korrigiere: Aua.'], tag: 'bot' },
  troll: { n: 'Troll', art: 'troll', m: [1.05, 1, .8, .8, .8], weak: 'fakt', res: 'caps', sk: [['hit', 3], ['gsmall', 2]], say: ['Umad?', 'War doch nur Spaß!', 'Du fütterst mich gerade. Danke.'], tag: 'troll' },
  edeltroll: { n: 'Edeltroll', art: 'troll|N=C,n=c,l=b', m: [1.2, 1.1, 1.1, .9, .9], weak: 'fakt', res: 'gef', sk: [['hit', 2], ['gsmall', 2], ['whatabout', 2]], say: ['Ich stelle nur Fragen.', 'Interessant, dass dich das so triggert.', 'Ich spiele nur des Teufels Advokaten.'], tag: 'troll' },
  konsolentroll: { n: 'Konsolenkrieger', art: 'troll|N=R,n=r,l=e', m: [1.2, 1.25, .8, 1, 1], weak: 'gef', res: 'caps', sk: [['hit', 3], ['flame', 2]], say: ['Auf meiner Konsole hätte ich gewonnen!', 'Exklusivtitel! EXKLUSIV!', 'PC-Portierung? Verrat!'], tag: 'troll' },
  amboss: { n: 'Amboss', art: 'amboss', m: [1.1, 1.3, .3, 2, .35], weak: 'tech', res: 'caps', sk: [['hit', 1], ['umfallen', 2], ['rosten', 1]], say: ['...', '*steht da*', '*ist ein Amboss*', 'Klonk.'], tag: 'amboss' },
  goldamboss: { n: 'Limited-Edition-Amboss', art: 'amboss|g=y,d=o,w=w', m: [1.2, 1.5, .3, 2.4, .4], weak: 'tech', res: 'fakt', sk: [['umfallen', 3], ['rosten', 1]], say: ['*steht limitiert da*', '*Nummer 14 von 500*'], tag: 'amboss', gold: 3 },
  khaddling: { n: 'KHADDling', art: 'khadd', m: [.9, 1, 1, .8, 1.1], weak: 'gef', res: 'meme', sk: [['hit', 3], ['khaddy', 2]], say: ['KHADD?', 'KHADD KHADD.', 'KHADD! (Es wirkt gekränkt.)'], tag: 'khadd' },
  khaddmonster: { n: 'KHADD-Monster', art: 'khadd|v=n,y=R,r=y', m: [1.4, 1.2, 1.1, 1.1, .9], weak: 'fakt', res: 'meme', sk: [['hit', 2], ['khaddy', 2], ['khaddall', 1]], say: ['KHAAAADD!', 'KHADD ist, wenn man trotzdem lacht.'], tag: 'khadd' },
  fake: { n: 'Fake-Account', art: 'fake', m: [1, 1, 1, .9, 1.1], weak: 'fakt', res: 'meme', sk: [['hit', 3], ['gbuff', 1], ['konter', 2]], say: ['Hallo, ich bin ein echter Mensch namens Mensch.', 'Bin neu hier! (Seit vier Accounts.)', 'Ich bin NICHT der, den ihr 2011 gesperrt habt.'], tag: 'fake' },
  doppel: { n: 'Doppelaccount', art: 'fake|w=C,m=b', m: [1.1, 1, 1.2, 1, 1.2], weak: 'tech', res: 'fakt', sk: [['hit', 2], ['gbuff', 2], ['zitat', 2]], say: ['Der andere da hat völlig recht!', 'Ich kenne ihn nicht. Er bin ich nicht.'], tag: 'fake' },
  populist: { n: 'Populist', art: 'popul', m: [1.15, 1, 1.15, 1, .9], weak: 'fakt', res: 'caps', sk: [['hit', 2], ['parole', 2], ['whatabout', 2]], say: ['Man wird ja wohl noch angreifen dürfen!', 'Die da oben (zeigt auf die Statusleiste)!', 'Das schreibt die Presse natürlich nicht!'], tag: 'popul' },
  unruhe: { n: 'Unruhestifter', art: 'unruh', m: [.85, 1.05, 1.1, .7, 1.25], weak: 'gef', res: 'caps', sk: [['hit', 2], ['flame', 3]], say: ['Hier ist mir zu viel Harmonie!', 'Lasst uns über Framerates reden!', 'Ich hol schon mal Benzin.'], tag: 'unruh' },
  zombie: { n: 'Zombie-Thread', art: 'zombie', m: [1.35, 1.1, .9, 1, .6], weak: 'meme', res: 'gef', sk: [['hit', 2], ['stoehn', 2], ['zitat', 1]], say: ['Hat sich... erledigt...', '*push*', 'Letzte Antwort: vor 6.112 Tagen.'], tag: 'tot' },
  geist: { n: 'Karteileiche', art: 'geist', m: [.9, .8, 1.3, .9, 1.2], weak: 'gef', res: 'tech', sk: [['stoehn', 2], ['ntcast', 1], ['zitat', 2]], say: ['Zuletzt online: 2007.', 'Ich wollte nur kurz mein Passwort zurücksetzen.'], tag: 'tot' },
  popup: { n: 'Pop-up', art: 'popup', m: [.8, .9, 1.1, .8, 1.3], weak: 'tech', res: 'fakt', sk: [['hit', 2], ['spam', 2], ['captcha', 1]], say: ['Möchten Sie diesen Angriff wirklich schließen?', 'Ihr PC hat 14 Trolle!', 'Cookies akzeptieren? [JA] [JAAA]'], tag: 'bot' },
  schnapp: { n: 'Schnäppchenjäger', art: 'schnapp', m: [1.05, 1.1, .9, 1, 1.05], weak: 'gef', res: 'fakt', sk: [['hit', 2], ['runter', 2], ['biss', 1]], say: ['Tausche gegen mein altes Handy!', 'Privatverkauf! Keine Haftung für Schläge!', 'Ist der noch da? Ist der noch da? Noch da?'], tag: 'händler' },
  pilz: { n: 'Lachpilz', art: 'pilz', m: [.85, .9, 1, .9, .8], weak: 'caps', res: 'meme', sk: [['hit', 2], ['khaddy', 1], ['gsmall', 1]], say: ['Haha. Ha.', 'Deine Prinzessin ist in einem anderen Spiel.'], tag: 'natur' },
  wurm: { n: 'Wurmfortsatz-Thread', art: 'wurm', m: [1.4, 1.25, .8, 1.1, .7], weak: 'fakt', res: 'tech', sk: [['biss', 3], ['zitat', 2]], say: ['Teil 47: Der Thread geht weiter!', 'Gab’s hier nicht schon mal einen Sandwurm?'], tag: 'natur' },
  nerd: { n: 'OV-Purist', art: 'nerd', m: [1, .9, 1.3, .9, 1], weak: 'meme', res: 'fakt', sk: [['konter', 3], ['zitat', 1], ['ntcast', 1]], say: ['Im Original ist dein Angriff viel nuancierter.', 'Den Kampf muss man im Kino sehen.', 'Hast du das BUCH gelesen?'], tag: 'kultur' },
  synchro: { n: 'Synchro-Verteidiger', art: 'nerd|c=r,o=k,R=y', m: [1.1, 1.1, 1.1, 1, .95], weak: 'caps', res: 'gef', sk: [['konter', 2], ['parole', 2]], say: ['Untertitel? Ich will GUCKEN, nicht lesen!', 'Die deutsche Stimme ist die echte Stimme!'], tag: 'kultur' },
  vier: { n: '404', art: 'vier', m: [1.1, 1, 1.25, 1.1, 1], weak: 'meme', res: 'tech', sk: [['vier', 3], ['lag', 1]], say: ['Dieser Gegner ist umgezogen.', 'Meinten Sie: verlieren?'], tag: 'bot' },
  affe: { n: 'Riesenaffe (nicht Kong)', art: 'affe', m: [4.2, 1.15, .8, 1, .9], weak: 'fakt', res: 'meme', sk: [['hit', 2], ['fass', 3]], say: ['Uga. (Rechtlich unbedenklich.)', '*trommelt lizenzfrei auf die Brust*'], tag: 'boss', big: 1 },
  feilscher: { n: 'Der letzte Preis', art: 'schnapp|t=R,y=M', m: [4, 1.2, 1.1, 1, 1], weak: 'gef', res: 'fakt', sk: [['hit', 2], ['runter', 3], ['biss', 1]], say: ['50. Mein letztes Wort. 40!', 'Meine Tochter hat Geburtstag. Seit Jahren.'], tag: 'boss', big: 1 },
  pfau: { n: 'Kritiker', art: 'popul|r=b,b=y', m: [1.3, 1, 1.1, 1, 1], weak: 'fakt', res: 'gef', sk: [['whatabout', 2], ['hit', 2]], say: ['Und wo kommt der Strom her?!', 'Mein Diesel schafft 1.200 Kilometer! Rückwärts!'], tag: 'popul' },
  kern: { n: 'Spam-Kernel', art: 'kern', m: [7, 1.05, 1.15, 1.1, .95], weak: 'meme', res: 'gef', sk: [['spam', 2], ['captcha', 2], ['lag', 1], ['hit', 1]], say: ['Nur noch 1.482.337 Newsletter.', 'Bestätigen Sie, dass Sie besiegt sind.', 'Ich habe Ihre Einwilligung bereits angenommen.'], tag: 'boss', big: 1, adds: 'popup' },
  kampf: { n: 'Der Kulturkampf', art: 'kampf', m: [7, 1.15, 1.1, 1, .9], weak: 'gef', res: 'caps', sk: [['konter', 2], ['parole', 2], ['flame', 1], ['hit', 1]], say: ['Linker Kopf: FILM! Rechter Kopf: SERIE!', 'Beide Köpfe: FRÜHER WAR MEHR BUCH!'], tag: 'boss', big: 1 },
  urkhadd: { n: 'Ur-KHADD', art: 'khadd|v=r,y=C,r=w', m: [5.5, 1.2, 1.1, 1, 1], weak: 'gef', res: 'meme', sk: [['khaddy', 2], ['khaddall', 2], ['hit', 1]], say: ['KHADD.', 'KHADD? KHADD!'], tag: 'boss', big: 1 },
  uralt: { n: 'Untoter Laberthread', art: 'zombie|d=v,N=R', m: [3.4, 1.1, 1.1, 1, .7], weak: 'meme', res: 'gef', sk: [['stoehn', 2], ['zitat', 2], ['hit', 1]], say: ['Seite 1 von 2.314.', 'Ich hab nicht alles gelesen, aber:'], tag: 'tot', big: 1 },
  minion: { n: 'Stammtisch-Zombie', art: 'zombie|d=n,g=l,N=y', m: [.55, .8, .7, .7, .6], weak: 'fakt', sk: [['hit', 1]], say: ['Hiiirn... oder Schnitzel...', 'Team „Quizly Bears“ meldet sich!'], tag: 'tot' },
  golem: { n: 'Konsens-Golem', art: 'golem', m: [2, 1.3, 1, 1.3, .8], sk: [['hit', 1]], say: ['SEHE ICH AUCH SO.', '+1', 'DEM IST NICHTS HINZUZUFÜGEN.'] }
};
/* ---------- Zufallsbegegnungen je Karte ---------- */
const ENC = {
  dschungel: { lv: [1, 4], g: [['grussbot', 'grussbot'], ['troll'], ['pilz', 'grussbot'], ['unruhe'], ['troll', 'grussbot'], ['pilz', 'pilz', 'grussbot'], ['amboss'], ['konsolentroll']] },
  urwald: { lv: [4, 7], g: [['schnapp', 'grussbot'], ['schnapp', 'schnapp'], ['fake', 'troll'], ['amboss', 'schnapp'], ['pilz', 'pilz', 'troll'], ['scalper'], ['fake', 'fake']] },
  wueste: { lv: [7, 10], g: [['wurm'], ['scalper', 'spambot'], ['konsolentroll', 'konsolentroll'], ['popup', 'popup', 'popup'], ['wurm', 'spambot'], ['konsolentroll', 'popup'], ['goldamboss', 'popup']] },
  friedhof: { lv: [10, 12], g: [['zombie', 'zombie'], ['geist', 'zombie'], ['geist', 'geist', 'geist'], ['zombie', 'troll', 'troll'], ['goldamboss', 'geist']] },
  sumpf: { lv: [12, 14], g: [['khaddling', 'khaddling', 'khaddling'], ['khaddmonster'], ['khaddmonster', 'khaddling'], ['edeltroll', 'khaddling'], ['pilz', 'khaddmonster', 'pilz']] },
  offtopic: { lv: [13, 16], g: [['unruhe', 'unruhe', 'edeltroll'], ['populist', 'unruhe'], ['populist', 'populist'], ['edeltroll', 'edeltroll'], ['doppel', 'populist'], ['goldamboss', 'unruhe']] },
  kultur: { lv: [16, 18], g: [['nerd', 'synchro'], ['nerd', 'nerd'], ['synchro', 'synchro', 'unruhe'], ['populist', 'nerd'], ['doppel', 'synchro', 'nerd']] },
  bots: { lv: [18, 20], g: [['kibot', 'spambot'], ['popup', 'popup', 'kibot'], ['fake', 'doppel', 'fake'], ['kibot', 'kibot'], ['scalper', 'scalper', 'popup'], ['doppel', 'kibot']] },
  relaunch: { lv: [20, 22], g: [['vier', 'vier'], ['vier', 'popup', 'popup'], ['kibot', 'vier'], ['goldamboss', 'vier'], ['populist', 'edeltroll', 'vier'], ['khaddmonster', 'vier']] },
  faden: { lv: [22, 24], g: [['zombie', 'geist', 'zombie'], ['vier', 'kibot', 'vier'], ['edeltroll', 'populist', 'konsolentroll'], ['khaddmonster', 'khaddmonster'], ['doppel', 'doppel', 'geist'], ['goldamboss', 'goldamboss']] }
};
