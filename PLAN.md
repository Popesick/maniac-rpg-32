# Maniac Forums RPG 32: Plan

Das vorhandene Spiel (`maniac-rpg`) bekommt eine neue Grafik im Stil von Final Fantasy VI. Story, Quests, Karten und Kampfregeln bleiben. Das alte Repo wird nur gelesen.

**Stand:** Alle Schritte sind fertig (Version 1.0). Das Spiel läuft unter https://popesick.github.io/maniac-rpg-32/

## Stil, wie in der Probe umgesetzt

| | alt | neu |
|---|---|---|
| Bild | 320×240 | 320×240, ganzzahlig vergrößert |
| Kachelraster | 16×16 | 16×16, die Karten passen unverändert |
| Figuren | 16×16 | etwa 24×32 (mit Hut oder Stachelfrisur höher), stehen weiter auf einer Kachel |
| Farben | EGA und NES | 15 Bit wie SNES und PS1, eigene Rampen je Material |
| Boden | einzelne Kacheln | durchgehende Flächen mit weichen Rändern |
| Licht | keins | von links oben, Schlagschatten, warme und kühle Tönung |
| Gespräche | kleiner Kopf | gemaltes Porträt, 48×48 |

**Warum 320×240 bleibt:** Menüs, Kampfraster und Texte sind auf diese Größe gebaut. So müssen sie nur neu gezeichnet und nicht neu angeordnet werden.

**Warum keine drehbare Schrägansicht wie in Final Fantasy Tactics:** Dafür müssten alle Karten Höhenstufen bekommen und Laufen, Karten und Kampfraster neu gebaut werden. Von Tactics kommen Farbstimmung und Licht.

## Umfang der Grafik

| Was | Anzahl im alten Spiel |
|---|---|
| Karten | 23 |
| Forenfiguren | 36 |
| Gegner | 53, aus 31 Grundformen und Farbvarianten |
| Mod-Bosse | 7 |
| Große Formen (Bosse, Endgegner) | 9 |
| Kleine Formen (Gegner und Objekte) | 59 |
| Böden und Wände | 35 |

## Schritte

1. **Fundament.** Fertig. Story, Daten, Figurentexte und Kampfregeln sind unverändert übernommen.
2. **Startseite spielbar.** Fertig, samt den vier Häusern von innen.
3. **Figuren.** Fertig. Begleiter, Mods und Newbie sind einzeln gestaltet, alle übrigen übersetzt `js/volk.js` aus den alten Beschreibungen.
4. **Übrige Karten.** Fertig: zehn Gebiete und fünf Arenen, beschrieben in `js/gebiete.js`.
5. **Kampf.** Fertig: Kampfplatz je Gebiet mit Landschaftsstreifen, Gegner etwa 40×42, Großgegner und Boss-Endformen bis 96×92. Die Mods haben auch vor der Endform eigene große Figuren (`js/mods.js`). Gegner stehen versetzt, die Reihen haben 34 Pixel Abstand. Trefferzahlen springen, jede Schadensart hat ihren eigenen Effekt, Besiegte zerfallen in Pixel (`js/effekte.js`).
6. **Politik-Forum.** Fertig: gleitendes Gehen und Drehen statt Feld für Feld, Texturen 64×64 für drei Ebenen, eigene Gegner, Obertroll und Kampfplätze (`js/dungeon.js`, `js/forum3d.js`).
7. **Abschluss.** Fertig: Titelbild, App-Symbol, Handy-Tasten im neuen Stil, Offline-Betrieb, GitHub Pages.

Nach jedem Schritt läuft der Testbot durch die Hauptquest, und es gibt Bilder zur Ansicht.

## Worauf zu achten ist

- **Spielstände:** Auf GitHub Pages liegen beide Spiele unter derselben Domain, und das alte speichert unter `mfrpg_…`. Das neue nutzt deshalb `mf32_…`. Alte Stände lassen sich per Code übernehmen (Optionen → Spielstand übertragen).
- **Offline-Cache:** Der alte Service Worker löscht fremde Caches, die mit `maniac-rpg-` beginnen. Der neue heißt deshalb `mf32-…`.
- **Verdeckung:** Bäume sind jetzt höher als eine Kachel. Vor Türen und Schildern stehen deshalb Büsche auf denselben gesperrten Feldern. Beim Laufen werden Baumkronen durchscheinend, wenn sie eine Figur verdecken.
- **Brunnen:** Er sperrt jetzt die sechs Felder, die er sichtbar belegt. Spielstände, die dort stehen, werden ein Feld versetzt.

## Entschieden

- Der Stil bleibt wie in der Probe.
- Slapshot hat braune Augen.
- Porträts zuerst für Begleiter und Mods.

## Noch offen

- Die Gesichter sind Platzhalter. Echte Gesichter nur mit Zustimmung der Beteiligten.
- Ob die übrigen Forenfiguren später auch Porträts bekommen.
