/**
 * Google Apps Script Web App backend for Daily Engineering Accountability (Iron Ledger).
 * Target Sheet: https://docs.google.com/spreadsheets/d/1B0kOU3ZHSPXo5k91NJSOEidstXZZyT1nDXk7jzHDXFE/edit
 *
 * Setup:
 * 1. Open the Google Sheet -> Extensions -> Apps Script.
 * 2. Paste this file into Code.gs.
 * 3. Go to Project Settings -> Script Properties and add:
 *      APPS_SCRIPT_SECRET = <your strong random secret>
 *    (Optional: SHEET_NAME = Logs  — defaults to the first tab if omitted)
 * 4. Click Deploy -> New deployment -> Select type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Copy the generated Web App URL (/exec) into .env.local as APPS_SCRIPT_URL.
 */

const HEADERS = [
  "Date",
  "Timestamp",
  "Hours Worked",
  "Category",
  "What I Did",
  "Accomplished",
  "Blockers",
  "XP Earned",
  "Streak Count",
];

function getSecret() {
  return PropertiesService.getScriptProperties().getProperty("APPS_SCRIPT_SECRET") || "";
}

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheetName = PropertiesService.getScriptProperties().getProperty("SHEET_NAME");
  let sheet = sheetName ? ss.getSheetByName(sheetName) : ss.getSheets()[0];
  if (!sheet) {
    sheet = ss.insertSheet(sheetName || "Sheet1");
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
  }
  return sheet;
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function isAuthorized(token) {
  const expected = getSecret();
  if (!expected) return false;
  return String(token || "") === expected;
}

function doGet(e) {
  try {
    const token = e && e.parameter ? e.parameter.token : "";
    if (!isAuthorized(token)) {
      return jsonResponse({ ok: false, error: "Unauthorized token." });
    }

    const sheet = getSheet();
    const values = sheet.getDataRange().getValues();
    if (values.length <= 1) {
      return jsonResponse({ ok: true, count: 0, logs: [] });
    }

    const headers = values[0].map((h) => String(h).trim());
    const rows = values.slice(1).filter((r) => r.some((cell) => String(cell).trim() !== ""));

    const limitParam = e && e.parameter ? Number(e.parameter.limit) : 0;
    const sliced =
      Number.isInteger(limitParam) && limitParam > 0
        ? rows.slice(-limitParam)
        : rows;

    const logs = sliced.map((row) => {
      const obj = {};
      headers.forEach((header, idx) => {
        const val = row[idx];
        obj[header] = val instanceof Date ? val.toISOString() : val;
      });
      return obj;
    });

    return jsonResponse({
      ok: true,
      count: logs.length,
      logs: logs,
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const body = JSON.parse((e && e.postData && e.postData.contents) || "{}");

    if (!isAuthorized(body.token)) {
      return jsonResponse({ ok: false, error: "Unauthorized token." });
    }

    const sheet = getSheet();
    const timestamp = new Date().toISOString();
    const categoryText = Array.isArray(body.category)
      ? body.category.join(", ")
      : String(body.category || "");

    const newRow = [
      String(body.date || ""),
      timestamp,
      String(body.hoursWorked || "0h"),
      categoryText,
      String(body.whatIDid || ""),
      String(body.accomplished || ""),
      String(body.blockers || ""),
      Number(body.xpEarned || 0),
      Number(body.streakCount || 0),
    ];

    sheet.appendRow(newRow);

    return jsonResponse({
      ok: true,
      timestamp: timestamp,
      rowNumber: sheet.getLastRow(),
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  } finally {
    try {
      lock.releaseLock();
    } catch (_) {}
  }
}
