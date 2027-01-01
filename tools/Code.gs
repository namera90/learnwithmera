// Learn with Mera — website orders into Google Drive
//
// When someone submits the order form on learnwithmera.app, this script:
// 1. Checks the request (spam trap, rate limits, field rules, real file type)
// 2. Saves the receipts (1 to 3 files) in a PRIVATE Drive folder: "Learn with Mera — Receipts/<product>"
// 3. Adds one row to the Google Sheet "Learn with Mera — Orders"
// 4. Emails you a short notification
//
// Nothing is shared: the folder, the files and the Sheet stay private to your Google account.
// This file holds no passwords or keys, so it is safe for it to be public.

var SHEET_NAME  = 'Learn with Mera — Orders';
var FOLDER_NAME = 'Learn with Mera — Receipts';
var MAX_BYTES   = 8 * 1024 * 1024;   // largest receipt accepted (8 MB each)
var MAX_FILES   = 3;                 // receipts per order
var MAX_TOTAL   = 20 * 1024 * 1024;  // all receipts together
var NOTIFY      = true;              // false = no email notifications
var TZ          = 'Asia/Kuala_Lumpur';

// Limits against flooding (the web app URL is public by design)
var LIMIT_GLOBAL_10MIN = 30;   // all orders together, per 10 minutes
var LIMIT_EMAIL_10MIN  = 3;    // per email address, per 10 minutes
var LIMIT_DAY          = 300;  // all orders together, per day

// Must match the product ids on the website. "until" = last moment it can be ordered (MYT).
var PRODUCTS = {
  'excel-repack': { name: 'Excel Repack', price: 20 },
  'pbi-repack':   { name: 'Power BI Repack', price: 20 },
  'bundle':       { name: 'New Year bundle (Excel + Power BI Repack)', price: 35, until: '2027-01-04T23:59:59+08:00' }
};

var TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf' };

function doGet() {
  return ContentService.createTextOutput('OK');
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    // 0. Size check before reading anything (20 MB of files is about 27 MB as text)
    if (!e || !e.postData || !e.postData.contents || e.postData.contents.length > 30 * 1024 * 1024) return out({ ok: false, error: 'filesize' });

    var d;
    try { d = JSON.parse(e.postData.contents); } catch (x) { return out({ ok: false, error: 'bad' }); }
    if (!d || typeof d !== 'object') return out({ ok: false, error: 'bad' });

    // 1. Spam traps: hidden field filled, or sent faster than a person can fill the form
    if (d.website) return out({ ok: true, ref: 'OK' });
    if (!(Number(d.t) >= 3000)) return out({ ok: true, ref: 'OK' });

    // 2. Fields
    var p = PRODUCTS[String(d.product)];
    if (!p) return out({ ok: false, error: 'product' });
    if (p.until && Date.now() > Date.parse(p.until)) return out({ ok: false, error: 'ended' });
    var name  = clean(d.name, 80);
    var email = String(d.email || '').trim().toLowerCase().slice(0, 120);
    var phone = String(d.phone || '').replace(/[^\d+ ]/g, '').trim().slice(0, 20);
    if (name.length < 2) return out({ ok: false, error: 'fields' });
    if (!/^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/.test(email)) return out({ ok: false, error: 'fields' });
    if (phone.replace(/\D/g, '').length < 9) return out({ ok: false, error: 'fields' });

    // 3. Rate limits and double taps
    var cache = CacheService.getScriptCache();
    var nonce = String(d.nonce || '').replace(/[^\w-]/g, '').slice(0, 40);
    if (nonce && cache.get('n:' + nonce)) return out({ ok: true, ref: cache.get('n:' + nonce) });
    if (!lock.tryLock(15000)) return out({ ok: false, error: 'busy' });
    var day = Utilities.formatDate(new Date(), TZ, 'yyyyMMdd');
    var ek = 'e:' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, email));
    var g = Number(cache.get('g') || 0), em = Number(cache.get(ek) || 0), dy = Number(cache.get('d:' + day) || 0);
    if (g >= LIMIT_GLOBAL_10MIN || em >= LIMIT_EMAIL_10MIN || dy >= LIMIT_DAY) return out({ ok: false, error: 'busy' });

    // 4. Files: 1 to 3; each declared type must be allowed AND the bytes must really be that type
    if (!Array.isArray(d.files) || d.files.length < 1 || d.files.length > MAX_FILES) return out({ ok: false, error: 'files' });
    var blobs = [], total = 0;
    for (var i = 0; i < d.files.length; i++) {
      var f = d.files[i] || {}, type = String(f.type || ''), bytes;
      if (!TYPES[type]) return out({ ok: false, error: 'filetype' });
      try { bytes = Utilities.base64Decode(String(f.data || '')); } catch (x) { return out({ ok: false, error: 'filetype' }); }
      if (!bytes.length || bytes.length > MAX_BYTES) return out({ ok: false, error: 'filesize' });
      total += bytes.length;
      if (total > MAX_TOTAL) return out({ ok: false, error: 'filesize' });
      if (!realType(bytes, type)) return out({ ok: false, error: 'filetype' });
      blobs.push({ bytes: bytes, type: type });
    }

    // 5. Save privately
    var ref = 'LWM-' + Utilities.formatDate(new Date(), TZ, 'yyMMdd') + '-' + Utilities.getUuid().slice(0, 6).toUpperCase();
    var safeName = name.replace(/^'/, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'buyer';
    var folder = subFolder(rootFolder(), p.name), links = [];
    for (var j = 0; j < blobs.length; j++) {
      var suffix = blobs.length > 1 ? '_' + (j + 1) : '';
      var file = folder.createFile(Utilities.newBlob(blobs[j].bytes, blobs[j].type, ref + '_' + safeName + suffix + '.' + TYPES[blobs[j].type]));
      try { file.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE); } catch (x) {}
      links.push(file.getUrl());
    }

    var sh = sheet();
    sh.appendRow([new Date(), ref, name, "'" + email, "'" + phone, p.name, 'RM' + p.price, links.join('\n'), 'New', '']);

    cache.put('g', String(g + 1), 600);
    cache.put(ek, String(em + 1), 600);
    cache.put('d:' + day, String(dy + 1), 21600);
    if (nonce) cache.put('n:' + nonce, ref, 600);

    if (NOTIFY) {
      MailApp.sendEmail(Session.getEffectiveUser().getEmail(),
        'New order ' + ref + ' · ' + p.name,
        'Ref: ' + ref + '\nName: ' + name + '\nEmail: ' + email + '\nPhone: ' + phone +
        '\nProduct: ' + p.name + ' (RM' + p.price + ')' +
        '\n\nReceipts:\n' + links.join('\n') + '\nSheet: ' + sh.getParent().getUrl() +
        '\n\nCheck the money is in your RHB account before sending access. Receipts can be faked.');
    }
    return out({ ok: true, ref: ref });
  } catch (err) {
    console.error('order failed: ' + (err && err.message));   // no personal data in the log
    return out({ ok: false, error: 'server' });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

// ---------- helpers ----------

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// one line, limited length, and never read as a formula by Sheets
function clean(v, max) {
  var s = String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

// checks the first bytes of the file, so a renamed script or program is refused
function realType(b, type) {
  var h = function (i) { return (b[i] + 256) % 256; };
  if (type === 'image/jpeg') return h(0) === 0xFF && h(1) === 0xD8 && h(2) === 0xFF;
  if (type === 'image/png')  return h(0) === 0x89 && h(1) === 0x50 && h(2) === 0x4E && h(3) === 0x47;
  if (type === 'image/webp') return h(0) === 0x52 && h(1) === 0x49 && h(2) === 0x46 && h(3) === 0x46 && h(8) === 0x57 && h(9) === 0x45 && h(10) === 0x42 && h(11) === 0x50;
  if (type === 'application/pdf') return h(0) === 0x25 && h(1) === 0x50 && h(2) === 0x44 && h(3) === 0x46;
  return false;
}

function rootFolder() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  var f = DriveApp.createFolder(FOLDER_NAME);
  try { f.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE); } catch (e) {}
  props.setProperty('FOLDER_ID', f.getId());
  return f;
}

function subFolder(parent, name) {
  var it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}

function sheet() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('SHEET_ID'), ss;
  if (id) { try { ss = SpreadsheetApp.openById(id); } catch (e) {} }
  if (!ss) {
    ss = SpreadsheetApp.create(SHEET_NAME);
    props.setProperty('SHEET_ID', ss.getId());
    var sh = ss.getSheets()[0];
    sh.setName('Orders');
    sh.appendRow(['Submitted', 'Ref', 'Name', 'Email', 'Phone', 'Product', 'Price', 'Receipt', 'Status', 'Notes']);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, 10).setFontWeight('bold').setBackground('#107C41').setFontColor('#ffffff');
    sh.getRange('I2:I').setDataValidation(SpreadsheetApp.newDataValidation()
      .requireValueInList(['New', 'Verified', 'Access sent', 'Problem'], true).build());
    sh.setColumnWidths(1, 10, 150);
  }
  return ss.getSheets()[0];
}

// Run once from the editor (pick "setup", press Run) to create the folder and Sheet
// and approve the permissions before you deploy.
function setup() {
  rootFolder(); sheet();
  console.log('Sheet: ' + sheet().getParent().getUrl());
  console.log('Folder: ' + rootFolder().getUrl());
}
