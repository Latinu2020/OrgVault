# Canvas compatibil cu Obsidian — design

## Ce vrem și de ce
O tablă infinită în OrgVault pe care să aranjezi vizual idei și note, ca în
Obsidian, salvată în fișiere `.canvas` (JSON Canvas 1.0) pe care le poți
deschide în ambele aplicații. (Scopul „organizare vizuală” e presupunerea mea.)

## Ce vezi
- `.canvas` apare în explorator lângă note; „Canvas nou” în meniul de fișiere și în paletă.
- Se deschide într-o filă, în locul editorului.
- Dublu-click pe gol: card de text. Trage o notă sau o imagine din explorator: card de fișier.
- Card de link pentru o adresă web; grup cu etichetă care își mută și conținutul.
- Tragi de card ca să-l muți (tot cardul, mai puțin în timpul editării); tragi de colț ca să-l redimensionezi.
- Tragi din punctul de pe marginea unui card spre alt card: săgeată. Săgeata poate avea etichetă.
- Culorile 1–6 pentru carduri și săgeți.
- Zoom cu Ctrl+rotiță, deplasare cu rotița sau Space+tragere, buton „Încadrează tot”.
- Selecție multiplă cu dreptunghi sau Shift+click; Delete șterge; Ctrl+Z / Ctrl+Y.
- Salvare automată.

## Compatibilitate
- Citim și scriem toate tipurile din JSON Canvas 1.0: text, file, link, group, edges.
- Câmpurile pe care nu le cunoaștem se păstrează la salvare.
- Un fișier `.canvas` invalid se deschide cu un mesaj de eroare și nu este suprascris.
- Textul cardurilor este Markdown, cum cere formatul (și cum îl afișează Obsidian).
- **Limită:** cardurile care trimit la note `.org` se randează în OrgVault, dar
  Obsidian nu știe `.org` și le arată ca fișiere nesuportate. Cardurile de text,
  imaginile și linkurile merg în ambele.

## Ce nu intră acum
Ecran tactil, colaborare în timp real, fundal de imagine pentru grupuri (se
păstrează în fișier, dar nu se afișează), export al tablei ca imagine,
linkuri către un canvas din interiorul notelor, sticky-uri pe tablă.

## Abordări
1. **`.canvas` (JSON Canvas)** — aleasă: deschizi aceeași tablă și în Obsidian; trebuie respectat formatul.
2. **Tablă doar pentru sticky-uri** — mai simplă, dar fără legături și fără Obsidian.
3. **Format propriu în `.org`** — text curat în vault, dar Obsidian nu l-ar putea citi.

## Cum se construiește (alegerile mele)
- Fără biblioteci noi: DOM pentru carduri, SVG pentru săgeți, ca restul aplicației.
- `canvas.js`: citire, scriere și geometrie, testabile în Node (`npm test`).
  `canvasview.js`: interfața.
- Markdown-ul din carduri trece prin convertorul existent (`md.js`) și apoi prin `org.js`.
- `.canvas` este ținut separat de note, ca să nu apară în agendă, etichete sau Kanban.
- Desktop și browser: scanarea folderului, redenumirea, ștergerea (cu coș),
  backup-ul și sincronizarea Git includ și `.canvas`.
- La redenumirea unei note sau imagini se actualizează cardurile care trimit la ea.
- Dacă fișierul se schimbă pe disc, se reîncarcă, dacă nu există modificări nesalvate.
- Texte în română și engleză.

## Gata înseamnă
Un `.canvas` făcut în Obsidian se deschide, se modifică și rămâne valid; testele
unitare, de interfață și E2E trec.
