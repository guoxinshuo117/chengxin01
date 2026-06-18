const CONFIG = {
  spreadsheetId: "", // Paste your Google Sheet ID here after creating the response workbook.
  sheetNames: {
    quiz_result: "responses",
    pledge: "pledges",
    feedback: "feedback",
    game_event: "events",
    content_flag: "content_flags"
  },
  allowedTypes: ["quiz_result", "pledge", "feedback", "game_event", "content_flag"],
  maxTextLength: 800
};

function doGet() {
  return json_({ ok: true, service: "jiexian-student-open-api" });
}

function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    const record = JSON.parse(raw);
    const normalized = normalizeRecord_(record);
    appendRecord_(normalized);
    return json_({ ok: true, id: normalized.id });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

function setupSheets() {
  const ss = getSpreadsheet_();
  const headers = ["createdAt", "id", "anonId", "type", "schemaVersion", "source", "page", "gradeBand", "college", "scores", "answers", "feedback", "contact", "consent", "payloadJson"];
  Object.keys(CONFIG.sheetNames).forEach(type => {
    const name = CONFIG.sheetNames[type];
    const sheet = ss.getSheetByName(name) || ss.insertSheet(name);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(headers);
      sheet.setFrozenRows(1);
    }
  });
}

function normalizeRecord_(record) {
  if (!record || typeof record !== "object") throw new Error("Invalid JSON body.");
  const type = clean_(record.type, 40);
  if (CONFIG.allowedTypes.indexOf(type) === -1) throw new Error("Invalid submission type.");
  const payload = record.payload && typeof record.payload === "object" ? record.payload : {};
  if (payload.website) throw new Error("Bot field is not empty.");
  if (payload.consent !== true) throw new Error("Consent is required.");

  return {
    createdAt: new Date(),
    id: clean_(record.id, 80),
    anonId: clean_(record.anonId, 80),
    type,
    schemaVersion: clean_(record.schemaVersion, 60),
    source: clean_(record.source, 80),
    page: clean_(record.page, 120),
    gradeBand: clean_(payload.gradeBand, 40),
    college: clean_(payload.college, 80),
    scores: stringify_(payload.scores),
    answers: stringify_(payload.answers),
    feedback: clean_(payload.feedback || payload.message || payload.pledge, CONFIG.maxTextLength),
    contact: clean_(payload.contact, 120),
    consent: payload.consent === true,
    payloadJson: stringify_(payload)
  };
}

function appendRecord_(row) {
  const ss = getSpreadsheet_();
  const sheetName = CONFIG.sheetNames[row.type];
  if (!sheetName) throw new Error("No sheet for type.");
  let sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    setupSheets();
    sheet = ss.getSheetByName(sheetName);
  }
  sheet.appendRow([
    row.createdAt,
    row.id,
    row.anonId,
    row.type,
    row.schemaVersion,
    row.source,
    row.page,
    row.gradeBand,
    row.college,
    row.scores,
    row.answers,
    row.feedback,
    row.contact,
    row.consent,
    row.payloadJson
  ]);
}

function getSpreadsheet_() {
  if (!CONFIG.spreadsheetId) throw new Error("Missing spreadsheetId in Apps Script CONFIG.");
  return SpreadsheetApp.openById(CONFIG.spreadsheetId);
}

function clean_(value, maxLen) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, maxLen || CONFIG.maxTextLength);
}

function stringify_(value) {
  if (value == null || value === "") return "";
  return JSON.stringify(value).slice(0, 5000);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

