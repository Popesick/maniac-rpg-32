# Maniac Forums RPG 32: Plan

Das vorhandene Spiel (`maniac-rpg`) bekommt eine neue Grafik im Stil von Final Fantasy VI. Story, Quests, Karten und Kampfregeln bleiben. Das alte Repo wird nur gelesen.

**Stand:** Der Stil ist abgenommen. Fertig sind der Probe-Bildschirm (`index.html`) sowie Newbie, die acht Begleiter und die fünf Mods mit Laufbildern und Porträts (`figuren.html`).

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

1. **Fundament.** Spielcode ins neue Projekt kopieren, Grafik abtrennen, Tests übernehmen. Danach läuft das ganze Spiel, noch mit alter Grafik.
2. **Startseite spielbar.** Laufen in vier Richtungen, alle Figuren und Häuser dort, Fenster und Menüs.
3. **Figuren.** Baukasten: fertig. Begleiter, Mods und Newbie: fertig. Offen: die übrigen Forenfiguren als Laufbilder.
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

## Entschieden

- Der Stil bleibt wie in der Probe.
- Slapshot hat braune Augen.
- Porträts zuerst für Begleiter und Mods.

## Noch offen

- Ob die übrigen Forenfiguren später auch Porträts bekommen.
- Die Kampfformen der Mods (z. B. Quizmaster Omega) kommen mit Schritt 5.
