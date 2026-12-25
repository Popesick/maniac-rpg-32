# Maniac Forums RPG 32

Neufassung des [Maniac Forums RPG](https://github.com/Popesick/maniac-rpg) in 16/32-Bit-Pixeloptik im Stil von Final Fantasy VI. Story, Quests, Karten und Kampfregeln sind gleich. Wie die Neufassung entstanden ist, steht im [Plan](PLAN.md).

## Spielen
**https://popesick.github.io/maniac-rpg-32/** oder `index.html` im Browser öffnen. Kein Build, keine Abhängigkeiten. `figuren.html` zeigt Newbie, Begleiter und Mods.

| Taste | Wirkung |
|---|---|
| Pfeile / WASD | laufen (Umschalt: rennen) |
| Enter / Leertaste | reden, bestätigen |
| X / Esc | Menü, zurück (hält auch den Auto-Kampf an) |
| M / Q | Karte / Questlog |
| F oder Alt+Enter | Vollbild (ganzzahlig vergrößert, auf 8K 18-fach) |

Gamepad geht auch. Am Handy liegen halbdurchsichtige Tasten über dem Bild. Das Zahnrad öffnet Vollbild, „Tasten anordnen“ (verschieben, Größe, Deckkraft, getrennt für Hoch- und Querformat) und „Als App installieren“ (läuft dann auch offline). Im Bonus-Dungeon: links/rechts drehen, hoch vorwärts, runter zurück.

Nach dem Abspann öffnet sich am Brunnen der Startseite das Politik-Forum: drei Ebenen in 3D-Ansicht mit frei gleitender Bewegung (hoch/runter geht, links/rechts dreht, beides zugleich geht auch, Enter spricht an, M zeigt die Karte). Ältere Spielstände funktionieren weiter. Unter Optionen → „Spielstand übertragen“ gibt es den Stand als Code zum Kopieren und Einlesen.

## Aufbau
| Datei | Inhalt |
|---|---|
| `js/pixel.js` | Pixelpuffer, Farbrampen, Dithering, Rauschen |
| `js/figuren.js` | Newbie und Slapshot von Hand, Slapshots Porträt |
| `js/baukasten.js` | Baukasten für Figuren: Körper, Frisuren, Bärte, Brillen, Laufschritte |
| `js/leute.js`, `js/portraits.js` | **Aussehen von Newbie, Begleitern und Mods** |
| `js/volk.js` | übersetzt alle anderen Figuren aus `npcs.js` in den Baukasten |
| `js/welt32.js` | Landschaft, Häuser, Brunnen, Gegenstände. `NEU` zählt die umgestellten Karten auf |
| `js/raum32.js` | Innenräume und Möbel |
| `js/gebiete.js` | Boden, Wege, Gewässer, Hindernisse und Licht je Gebiet, Kampfplätze |
| `js/monster.js`, `js/bosse.js`, `js/mods.js` | Gegner, Gegenstände, große Kampfformen |
| `js/forum3d.js` | Politik-Forum: Texturen, Gegner, Gegenstände |
| `js/effekte.js` | Kampfeffekte und Trefferzahlen |
| `js/core.js`, `world.js`, `battle.js`, `main.js` | Spielkern wie im alten Spiel, zeichnet mit der neuen Grafik |
| `js/data.js`, `story.js`, `npcs.js`, `politik.js`, `dungeon.js`, `maps.js` | Inhalte aus dem alten Spiel |
| `js/art.js` | alte Grafik für alles, was noch nicht umgestellt ist |
| `sw.js`, `manifest.webmanifest`, `icons/` | App und Offline-Betrieb. Neue Dateien in `sw.js` eintragen |

## Prüfen
```
npm install
node test/karten.mjs                  # alles erreichbar, alle Verweise gültig
node test/startseite.mjs              # Laufen, Brunnen, Türen, Bildtempo; ALT=<altes Spiel> prüft alte Spielstände
node test/durchspielen.mjs alles      # Bot spielt Haupt- und Nebenquests (auch: haupt, bonus)
node test/bedienung.mjs /tmp/bilder   # echte Tasten, Bilder von Karten und Bossen
```
Der Bonus-Bot verliert ab und zu gegen den Obertroll, wie im alten Spiel.

## Lizenz
[MIT](LICENSE)
