# Tema Obsidian și sincronizare Google Drive

**De ce:** aceleași note pe mai multe calculatoare fără git, într-o aplicație care arată ca Obsidian-ul autorului.

## Abordări Google Drive
1. *Google Drive pentru desktop*: fără cod, dar cere un program instalat. Respinsă de autor.
2. *Integrat, acces la tot Drive-ul* (`drive`): vede orice fișier, dar cere un drept restricționat, mult peste nevoie.
3. **Integrat, doar fișierele aplicației (`drive.file`)**, aleasă. Limită: fișierele puse în Drive de alte aplicații nu se văd.

## Ce vede utilizatorul
- **Temă „Obsidian”**: culorile din captură, taburi unite cu editorul, arbore fără iconițe de fișier, „Notă nouă” și căutarea ca iconițe. Implicită doar la instalări noi. Bara din stânga rămâne.
- **Fereastră „Google Drive”** (Setări › Vault, paletă, bara de stare): conectare în browser, alegerea sau crearea folderului, stare, „Sincronizează acum”, schimbare folder, deconectare.
- Sincronizare la pornire, după un minut fără tastare și la 5 minute, ca la git; în plus, la ieșire (cel mult 20 de secunde).

## Reguli de siguranță
- Comparație în trei: local, Drive, ultima stare comună (md5).
- Ambele modificate: rămâne versiunea locală, iar cea din Drive devine „nume (Drive dată).org” alături.
- Ștergerile merg în coș (`.trash` local, coșul Drive), niciodată definitiv.
- Dacă s-ar șterge peste jumătate din fișiere (minimum 5), se oprește și cere confirmare.
- Folder Drive lipsă sau șters: se oprește, nu atinge notele.
- Înainte de orice scriere se verifică din nou că fișierul nu s-a schimbat între timp.
- Fișierele care încep cu punct (deci și `.git`) nu se sincronizează; numele nesigure din Drive se ignoră.
- Tokenul stă criptat (`safeStorage`), în afara vaultului.

## În afara scopului
Foldere goale, fișiere Google Docs, telefon, ID OAuth inclus în aplicație (fiecare își folosește proiectul Google Cloud).
