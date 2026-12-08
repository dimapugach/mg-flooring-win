/** @OnlyCurrentDoc */
// MG Flooring Win: saves website requests into this Google Sheet and emails them to you.
// Setup: open your Google Sheet > Extensions > Apps Script > paste this > Save > Run > Deploy.
// The email goes to the Google account that owns this script.

// Press "Run" once to give permission and check that everything works.
function test() {
  save_({ kind: 'quote', name: 'Test Request', phone: '204-000-0000', email: Session.getEffectiveUser().getEmail(), flooring: 'Carpet', description: 'This is a test. You can delete this row.' });
}

// The website sends each request here.
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    if (!data.name || !data.email) return json_({ ok: false });
    save_(data);
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false });
  }
}

const KEYS_ = ['name', 'phone', 'email', 'address', 'flooring', 'sqft', 'budget', 'description'];
const HEAD_ = ['Date', 'Type', 'Name', 'Phone', 'Email', 'Address', 'Flooring', 'Sq ft', 'Budget', 'Description', 'Photos', 'Email sent'];

function save_(data) {
  const photos = (data.photos || []).map(function (p) { return Utilities.newBlob(Utilities.base64Decode(p.data), p.type, p.name); });
  const type = data.kind === 'contact' ? 'Message' : 'Quote request';
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  let sheet, row;
  try {
    const book = SpreadsheetApp.getActiveSpreadsheet();
    sheet = book.getSheetByName('Requests');
    if (!sheet) {
      sheet = book.insertSheet('Requests', 0);
      sheet.appendRow(HEAD_);
      sheet.setFrozenRows(1);
      sheet.getRange(1, 1, 1, HEAD_.length).setFontWeight('bold');
    }
    sheet.appendRow([new Date(), type].concat(KEYS_.map(function (k) { return safe_(data[k]); }), [photos.length, 'no']));
    row = sheet.getLastRow();
  } finally {
    lock.releaseLock();
  }
  // The row is already saved, so a failed email does not lose the request.
  try {
    MailApp.sendEmail({
      to: Session.getEffectiveUser().getEmail(),
      replyTo: data.email,
      subject: 'MG Flooring: ' + type.toLowerCase() + ' from ' + String(data.name).replace(/\s+/g, ' '),
      body: KEYS_.filter(function (k) { return data[k]; }).map(function (k) { return HEAD_[KEYS_.indexOf(k) + 2] + ': ' + data[k]; }).join('\n'),
      attachments: photos,
    });
    sheet.getRange(row, HEAD_.length).setValue('yes');
  } catch (err) {
    console.error(err);
  }
}

// Stops text such as "=..." from being run as a spreadsheet formula.
function safe_(value) {
  const s = String(value || '');
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
