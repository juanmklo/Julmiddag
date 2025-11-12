/**
 * Google Apps Script backend för att spara anmälningar i Google Sheets.
 * Steg i korthet:
 * 1) Skapa ett Google Sheet med rubriker på rad 1 (se kolumner nedan).
 * 2) Skapa ett Apps Script (Extensions → Apps Script) och klistra in denna kod.
 * 3) Byt ut SHEET_ID och SHEET_NAME här nedan.
 * 4) Deploy → New deployment → Type: Web app → Execute as: Me → Who has access: Anyone (eller organisationen).
 * 5) Kopiera Web App URL och klistra in i script.js som APPS_SCRIPT_URL.
 */
const SHEET_ID = 'BYT_UT_TILL_DITT_SHEET_ID';
const SHEET_NAME = 'Anmalningar';

/** Aktivera CORS om du vill kunna läsa svar i webben (ta bort no-cors i JS). */
function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);

    // Rubriker om saknas
    if (sh.getLastRow() === 0) {
      sh.appendRow(['Timestamp','Namn','Email','Telefon','Respektive namn','Respektive email','Specialkost (lista)','Specialkost beskrivning','Meddelande','GDPR']);
    }

    const row = [
      new Date(),
      body.namn || '',
      body.email || '',
      body.telefon || '',
      body.respektive && body.respektive.namn ? body.respektive.namn : '',
      body.respektive && body.respektive.email ? body.respektive.email : '',
      Array.isArray(body.specialkost) ? body.specialkost.join(', ') : '',
      body.specialkost_beskrivning || '',
      body.meddelande || '',
      body.gdpr ? 'Ja' : 'Nej'
    ];
    sh.appendRow(row);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON)
      .setHeaders({ 'Access-Control-Allow-Origin': '*' });
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON)
      .setHeaders({ 'Access-Control-Allow-Origin': '*' });
  }
}

/** Preflight CORS (om du ställer in fetch med CORS) */
function doOptions() {
  return ContentService
    .createTextOutput('')
    .setMimeType(ContentService.MimeType.TEXT)
    .setHeaders({
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
}
