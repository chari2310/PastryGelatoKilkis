# Pastry Gelato Κιλκίς

Το site του Pastry Gelato και του Zisis Patisserie στο Κιλκίς. Η αρχική εισαγωγή στο GitHub αντιστοιχεί στη δημοσιευμένη έκδοση 41.

- **Ιστότοπος:** https://gelato-pastry-kilkis.toliopthepresi.chatgpt.site/
- **Αρχεία εφαρμογής:** `dist/` — HTML, CSS και JavaScript χωρίς build ή εγκατάσταση εξαρτήσεων.
- **Κατάλογος:** `dist/catalog.js`. Εικόνες και βίντεο: `dist/assets/`.
- **Είσοδος καταστήματος στο κινητό:** `dist/entry.js`, `dist/entry.css`, `dist/assets/entry/`.

## Τοπική προεπισκόπηση

Από τον βασικό φάκελο του repo, τρέξε πρώτα `node scripts/prepare.mjs` (Node.js 18+). Ανασυνθέτει το βίντεο 4K από τα δύο τμήματα στο `media-source/` χωρίς επανακωδικοποίηση και ελέγχει το SHA-256. Δεν χρειάζεται npm install. Έπειτα:

```sh
python -m http.server 8000 --directory dist
```

Άνοιξε το http://localhost:8000/. Εναλλακτικά, άνοιξε το `dist/index.html` με το Live Server του VS Code.

Στο Vercel η ανασύνθεση έχει ήδη οριστεί ως build command. Σε άλλη στατική φιλοξενία εκτέλεσε `node scripts/prepare.mjs` και δημοσίευσε τον `dist/`. Το ανέβασμα στο GitHub δεν ενεργοποιεί αυτόματα δημοσίευση στο υπάρχον URL.
