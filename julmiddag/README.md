# Julmiddag – anmälningssida
En enkel, modern anmälningssida där deltagare kan registrera sig själva, en respektive, samt specialkost.

## Filer
- `index.html` – formulär & layout
- `styles.css` – stil
- `script.js` – interaktivitet, validering och inskick till Google Sheets (valfritt)
- `apps-script.gs` – (valfritt) backend för Google Sheets via Google Apps Script

## Snabbstart (lokalt)
1. Ladda ned filerna och öppna `index.html` i din webbläsare.
2. Utan backend sparas anmälningar **lokalt i webbläsaren** (localStorage) så inget tappas bort under demo.

## Koppla till Google Sheets (rekommenderas)
1. Skapa ett nytt Google Sheet. Kopiera dess **ID** från URL:en.
2. Öppna *Extensions → Apps Script* och klistra in koden från `apps-script.gs`.
   - Ändra `SHEET_ID` till ditt blad-ID.
   - (Valfritt) ändra `SHEET_NAME`.
3. *Deploy → New deployment → Type: Web app*.
   - **Execute as:** Me
   - **Who has access:** Anyone (eller organisationen)
   - Klicka Deploy och kopiera **Web App URL**.
4. Öppna `script.js` och ersätt `YOUR_APPS_SCRIPT_WEB_APP_URL_HERE` med din URL.
   - Vill du ha svar från servern, ta bort `mode: 'no-cors'` i `fetch` **och** behåll CORS‑headers i Apps Script.
5. Publicera hemsidan (t.ex. GitHub Pages, Netlify, Vercel) genom att ladda upp `index.html`, `styles.css`, `script.js`.
   - Ingen server behövs – Apps Script är backend för själva sparandet.

## Export till CSV (från localStorage)
Om du kört lokalt utan backend och vill exportera:
- Öppna devtools Console och kör:
  ```js
  const data = JSON.parse(localStorage.getItem('julmiddag_anmalningar')||'[]');
  console.log(data);
  ```
- Alternativ: lägg till en knapp på sidan som genererar CSV.

## Fält som sparas
- Namn, e‑post, telefon
- Respektives namn/e‑post (om vald)
- Specialkost (förval + fri text)
- Meddelande
- GDPR‑samtycke
- Timestamp

## Anpassning
- Byt färger i `:root` i `styles.css`
- Lägg till egna specialkostval i `index.html`
- Lägg till max‑antal platser, sista anmälningsdag, etc. i `script.js` (enkelt att bygga vidare).
