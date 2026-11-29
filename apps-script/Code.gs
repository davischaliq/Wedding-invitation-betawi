function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    if (!data || data.action !== "save") return resp(400, { error: "bad request" });
    var w = data.wish;
    var sheet = getSheet();
    sheet.appendRow([
      new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" }),
      w.id || ("wish-" + Date.now()),
      w.name || "",
      w.attendance || "hadir",
      w.guestCount ? Number(w.guestCount) : "",
      w.message || "",
      w.guest || ""
    ]);
    return resp(200, { ok: true });
  } catch (err) {
    return resp(500, { error: String(err) });
  }
}

function doGet(e) {
  try {
    var sheet = getSheet();
    var rows = sheet.getDataRange().getValues();
    rows.shift();
    var wishes = [];
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      var id = String(r[1] || "");
      var name = String(r[2] || "");
      if (id && name) {
        wishes.push({
          id: id,
          name: name,
          attendance: String(r[3] || "hadir"),
          guestCount: (r[4] === "" || r[4] == null) ? undefined : Number(r[4]),
          message: String(r[5] || ""),
          guest: String(r[6] || ""),
          date: String(r[0] || "Baru saja")
        });
      }
    }
    wishes.sort(function(a, b) {
      return (new Date(b.date).getTime() || 0) - (new Date(a.date).getTime() || 0);
    });
    return resp(200, wishes);
  } catch (err) {
    return resp(500, { error: String(err) });
  }
}

function setupSheet() {
  var ss = SpreadsheetApp.openById("1kaH49DQqMSF0bI9hQwPOsdqIaA9Dlytbn_zlYJQyv-o");
  var ws = ss.getSheetByName("RSVP-MITHA");
  if (!ws) ws = ss.insertSheet("RSVP-MITHA");
  ws.clear();
  ws.appendRow(["timestamp", "id", "name", "attendance", "guestCount", "message", "guest"]);
  ws.getRange(1, 1, 1, 7).setFontWeight("bold").setBackground("#dfc282");
  ws.setFrozenRows(1);
  Logger.log("Sheet setup complete");
}

function getSheet() {
  var ss = SpreadsheetApp.openById("1kaH49DQqMSF0bI9hQwPOsdqIaA9Dlytbn_zlYJQyv-o");
  var ws = ss.getSheetByName("RSVP-MITHA");
  if (!ws) ws = ss.insertSheet("RSVP-MITHA");
  if (ws.getLastRow() === 0) ws.appendRow(["timestamp", "id", "name", "attendance", "guestCount", "message", "guest"]);
  return ws;
}

function resp(code, body) {
  var output;
  if (Array.isArray(body) || typeof body === "object") {
    output = ContentService.createTextOutput(JSON.stringify(body));
  } else {
    output = ContentService.createTextOutput(String(body));
  }
  output.setMimeType(ContentService.MimeType.JSON);
  return output;
}
