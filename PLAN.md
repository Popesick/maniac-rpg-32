# Maniac Forums RPG 32: Plan

Das vorhandene Spiel (`maniac-rpg`) bekommt eine neue Grafik im Stil von Final Fantasy VI. Story, Quests, Karten und Kampfregeln bleiben. Das alte Repo wird nur gelesen.

**Stand:** Der Probe-Bildschirm ist fertig (`index.html`). Alles Weitere wartet auf die Entscheidung unten.

## Stil, wie in der Probe umgesetzt

| | alt | neu |
|---|---|---|
| Bild | 320×240 | 320×240, ganzzahlig vergrößert |
| Kachelraster | 16×16 | 16×16, die Karten passen unverändert |
| Figuren | 16×16 | 24×32, stehen weiter auf einer Kachel |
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

1. **Fundament.** Spielcode ins neue Projekt kopieren, Grafik abtrennen, Tests übernehmen. Danach läuft das ganze Spiel, noch mit alter Grafik.
2. **Startseite spielbar.** Laufen in vier Richtungen, alle Figuren und Häuser dort, Fenster und Menüs.
3. **Figuren.** Baukasten für die 36 Forenfiguren, wichtige Figuren von Hand, Porträts.
4. **Übrige Karten.** Innenräume, Dschungel, Wüste und die anderen Gebiete.
5. **Kampf.** Hintergründe je Gebiet, Gegner etwa 48×48, Bosse etwa 96×96, Effekte.
6. **Politik-Forum.** Neue Wandtexturen und Gegner für die 3D-Ansicht.
7. **Abschluss.** Titelbild, Symbol, Handy, Offline-Betrieb, Veröffentlichung.

Nach jedem Schritt läuft der Testbot durch die Hauptquest, und es gibt Bilder zur Ansicht.

## Worauf zu achten ist

- **Spielstände:** Auf GitHub Pages liegen beide Spiele unter derselben Domain, und das alte speichert unter `mfrpg_…`. Das neue braucht eigene Schlüssel, sonst überschreiben sich die Stände. Alte Stände sollen per Code übertragbar bleiben.
- **Offline-Cache:** Der alte Service Worker löscht fremde Caches, die mit `maniac-rpg-` beginnen. Der neue Cache darf deshalb nicht so heißen.
- **Verdeckung:** Bäume sind jetzt höher als eine Kachel. Vor Türen und Schildern stehen deshalb Büsche auf denselben gesperrten Feldern. Beim Laufen werden Baumkronen durchscheinend, wenn sie eine Figur verdecken.
- **Brunnen:** Er sieht drei Kacheln breit aus, sperrt im alten Spiel aber nur eine. Vorschlag: auch die sichtbaren Felder sperren und Spielstände, die dort stehen, ein Feld versetzen.

## Zu entscheiden

1. Passt der Stil, oder soll er dunkler und gedämpfter werden, näher an Tactics?
2. Passen Größe und Aussehen der Figuren? Slapshots blaue Augen im Porträt sind geraten.
3. Porträts für alle 36 Figuren oder nur für Begleiter und Mods?
