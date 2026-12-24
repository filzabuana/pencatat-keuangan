/**
 * LangitKas — Google Apps Script Backend
 * -------------------------------------
 * Cara pakai singkat:
 * 1. Buat Google Spreadsheet baru.
 * 2. Klik Extensions → Apps Script.
 * 3. Hapus isi Code.gs bawaan, lalu paste seluruh kode ini.
 * 4. (Opsional) Isi API_PIN di bawah untuk keamanan tambahan,
 *    harus sama dengan PIN di menu Setelan aplikasi web.
 * 5. Simpan (Ctrl+S), lalu klik Deploy → New deployment.
 *    - Type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 6. Copy URL Web App (.../exec) lalu tempel ke menu Setelan → Koneksi Google Sheets.
 *
 * Catatan: Sheet Transaksi, Dompet, Kategori, dan Settings akan dibuat
 * OTOMATIS saat pertama kali aplikasi terhubung atau fungsi setupSheets() dijalankan.
 */

const API_PIN = ''; // Kosongkan jika tanpa PIN, atau isi contoh: '123456'

const SHEETS = {
  TX: 'Transaksi',
  WALLETS: 'Dompet',
  CATEGORIES: 'Kategori',
  RECURRING: 'Rutin',
  SETTINGS: 'Settings'
};

const HEADERS = {
  [SHEETS.TX]: ['id', 'date', 'type', 'amount', 'categoryId', 'walletId', 'toWalletId', 'note', 'updatedAt'],
  [SHEETS.WALLETS]: ['id', 'name', 'initialBalance', 'icon', 'color'],
  [SHEETS.CATEGORIES]: ['id', 'name', 'type', 'icon', 'color'],
  [SHEETS.RECURRING]: ['id', 'name', 'amount', 'categoryId', 'walletId', 'dueDay', 'autoPost', 'active'],
  [SHEETS.SETTINGS]: ['key', 'value']
};

const DEFAULT_WALLETS_SEED = [
  ['w-bca', 'BCA', 0, 'landmark', '#38BDF8'],
  ['w-tunai', 'Tunai', 0, 'banknote', '#34D399'],
  ['w-gopay', 'E-Wallet', 0, 'smartphone', '#818CF8']
];

const DEFAULT_CATEGORIES_SEED = [
  ['c-makan', 'Makan & Minum', 'keluar', 'utensils', '#38BDF8'],
  ['c-belanja', 'Belanja Dapur', 'keluar', 'shopping-bag', '#60A5FA'],
  ['c-transport', 'Transportasi', 'keluar', 'car', '#818CF8'],
  ['c-tagihan', 'Tagihan & Listrik', 'keluar', 'zap', '#F59E0B'],
  ['c-kesehatan', 'Kesehatan', 'keluar', 'heart-pulse', '#FB7185'],
  ['c-hiburan', 'Hiburan & Jalan', 'keluar', 'sparkles', '#A78BFA'],
  ['c-rumah', 'Kebutuhan Rumah', 'keluar', 'home', '#2DD4BF'],
  ['c-lain-k', 'Lainnya', 'keluar', 'tag', '#94A3B8'],
  ['c-gaji', 'Gaji Bulanan', 'masuk', 'wallet', '#10B981'],
  ['c-bonus', 'Bonus & THR', 'masuk', 'gift', '#34D399'],
  ['c-usaha', 'Hasil Usaha', 'masuk', 'store', '#38BDF8'],
  ['c-lain-m', 'Lainnya', 'masuk', 'plus-circle', '#60A5FA']
];

const DEFAULT_SETTINGS_SEED = [
  ['appName', 'LangitKas'],
  ['greetingName', 'Keluarga'],
  ['monthlyBudget', '5000000']
];

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function isAuthorized(pin) {
  if (!API_PIN) return true;
  return String(pin || '') === String(API_PIN);
}

function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  Object.keys(HEADERS).forEach((name) => {
    let sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
    }

    if (sheet.getLastRow() === 0) {
      const cols = HEADERS[name];
      sheet.getRange(1, 1, 1, cols.length).setValues([cols]);
      sheet.getRange(1, 1, 1, cols.length)
        .setFontWeight('bold')
        .setBackground('#E0F2FE')
        .setFontColor('#1B3654');
      sheet.setFrozenRows(1);

      if (name === SHEETS.WALLETS) {
        sheet.getRange(2, 1, DEFAULT_WALLETS_SEED.length, cols.length).setValues(DEFAULT_WALLETS_SEED);
      } else if (name === SHEETS.CATEGORIES) {
        sheet.getRange(2, 1, DEFAULT_CATEGORIES_SEED.length, cols.length).setValues(DEFAULT_CATEGORIES_SEED);
      } else if (name === SHEETS.SETTINGS) {
        sheet.getRange(2, 1, DEFAULT_SETTINGS_SEED.length, cols.length).setValues(DEFAULT_SETTINGS_SEED);
      }
    }
  });

  // Hapus "Sheet1" kosong bawaan jika semua sheet utama sudah ada
  const defaultSheet = ss.getSheetByName('Sheet1');
  if (defaultSheet && defaultSheet.getLastRow() === 0 && ss.getSheets().length > 1) {
    ss.deleteSheet(defaultSheet);
  }
}

function getSheet(name) {
  setupSheets();
  return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
}

function normalizeDateCell(value) {
  if (!value) return '';
  if (Object.prototype.toString.call(value) === '[object Date]' && !isNaN(value)) {
    return Utilities.formatDate(value, Session.getScriptTimeZone() || 'Asia/Jakarta', 'yyyy-MM-dd');
  }
  const str = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    return str.slice(0, 10);
  }
  return str;
}

function readAllData() {
  const txSheet = getSheet(SHEETS.TX);
  const wSheet = getSheet(SHEETS.WALLETS);
  const cSheet = getSheet(SHEETS.CATEGORIES);
  const rSheet = getSheet(SHEETS.RECURRING);
  const sSheet = getSheet(SHEETS.SETTINGS);

  const transactions = [];
  if (txSheet.getLastRow() > 1) {
    const rows = txSheet.getRange(2, 1, txSheet.getLastRow() - 1, HEADERS[SHEETS.TX].length).getValues();
    rows.forEach((r) => {
      if (!r[0]) return;
      transactions.push({
        id: String(r[0]),
        date: normalizeDateCell(r[1]),
        type: String(r[2] || 'keluar'),
        amount: Number(r[3]) || 0,
        categoryId: String(r[4] || ''),
        walletId: String(r[5] || ''),
        toWalletId: String(r[6] || ''),
        note: String(r[7] || ''),
        updatedAt: String(r[8] || '')
      });
    });
  }

  const wallets = [];
  if (wSheet.getLastRow() > 1) {
    const rows = wSheet.getRange(2, 1, wSheet.getLastRow() - 1, HEADERS[SHEETS.WALLETS].length).getValues();
    rows.forEach((r) => {
      if (!r[0]) return;
      wallets.push({
        id: String(r[0]),
        name: String(r[1] || 'Dompet'),
        initialBalance: Number(r[2]) || 0,
        icon: String(r[3] || 'wallet'),
        color: String(r[4] || '#38BDF8')
      });
    });
  }

  const categories = [];
  if (cSheet.getLastRow() > 1) {
    const rows = cSheet.getRange(2, 1, cSheet.getLastRow() - 1, HEADERS[SHEETS.CATEGORIES].length).getValues();
    rows.forEach((r) => {
      if (!r[0]) return;
      categories.push({
        id: String(r[0]),
        name: String(r[1] || 'Kategori'),
        type: String(r[2] || 'keluar'),
        icon: String(r[3] || 'tag'),
        color: String(r[4] || '#94A3B8')
      });
    });
  }

  const recurring = [];
  if (rSheet.getLastRow() > 1) {
    const rows = rSheet.getRange(2, 1, rSheet.getLastRow() - 1, HEADERS[SHEETS.RECURRING].length).getValues();
    rows.forEach((r) => {
      if (!r[0]) return;
      recurring.push({
        id: String(r[0]),
        name: String(r[1] || 'Pengeluaran Rutin'),
        amount: Number(r[2]) || 0,
        categoryId: String(r[3] || ''),
        walletId: String(r[4] || ''),
        dueDay: Math.min(31, Math.max(1, Number(r[5]) || 1)),
        autoPost: String(r[6]).toLowerCase() !== 'false' && r[6] !== false,
        active: String(r[7]).toLowerCase() !== 'false' && r[7] !== false
      });
    });
  }

  const settings = {};
  if (sSheet.getLastRow() > 1) {
    const rows = sSheet.getRange(2, 1, sSheet.getLastRow() - 1, 2).getValues();
    rows.forEach((r) => {
      if (!r[0]) return;
      settings[String(r[0])] = String(r[1] ?? '');
    });
  }

  let monthlyBudgets = {};
  if (settings.monthlyBudgets) {
    try {
      const parsed = JSON.parse(settings.monthlyBudgets);
      if (parsed && typeof parsed === 'object') monthlyBudgets = parsed;
    } catch (e) {
      monthlyBudgets = {};
    }
  }

  return {
    transactions,
    wallets,
    categories,
    recurring,
    settings: {
      appName: settings.appName || 'LangitKas',
      greetingName: settings.greetingName || 'Keluarga',
      monthlyBudget: Number(settings.monthlyBudget) || 5000000,
      monthlyBudgets
    },
    syncedAt: new Date().toISOString()
  };
}

function findRowById(sheet, id) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;
  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(id)) {
      return i + 2;
    }
  }
  return -1;
}

function upsertRow(sheet, id, rowValues) {
  const rowIndex = findRowById(sheet, id);
  if (rowIndex > 0) {
    sheet.getRange(rowIndex, 1, 1, rowValues.length).setValues([rowValues]);
    return 'updated';
  }
  sheet.appendRow(rowValues);
  return 'created';
}

function deleteRowById(sheet, id) {
  const rowIndex = findRowById(sheet, id);
  if (rowIndex > 0) {
    sheet.deleteRow(rowIndex);
    return true;
  }
  return false;
}

function saveSettingsMap(settingsObj) {
  const sheet = getSheet(SHEETS.SETTINGS);
  const allowedKeys = ['appName', 'greetingName', 'monthlyBudget', 'monthlyBudgets'];
  allowedKeys.forEach((key) => {
    if (settingsObj[key] !== undefined) {
      const val = typeof settingsObj[key] === 'object' ? JSON.stringify(settingsObj[key]) : String(settingsObj[key]);
      upsertRow(sheet, key, [key, val]);
    }
  });
}

function doGet(e) {
  try {
    const params = (e && e.parameter) || {};
    if (!isAuthorized(params.pin)) {
      return jsonResponse({ ok: false, error: 'PIN salah atau tidak valid.' });
    }
    const action = params.action || 'getAll';
    if (action === 'ping') {
      setupSheets();
      return jsonResponse({ ok: true, message: 'Koneksi berhasil!', timestamp: new Date().toISOString() });
    }
    const data = readAllData();
    return jsonResponse({ ok: true, data });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(10000);

  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const body = JSON.parse(raw);

    if (!isAuthorized(body.pin)) {
      return jsonResponse({ ok: false, error: 'PIN salah atau tidak valid.' });
    }

    const action = body.action || '';
    const payload = body.payload || {};
    const nowIso = new Date().toISOString();

    switch (action) {
      case 'getAll': {
        return jsonResponse({ ok: true, data: readAllData() });
      }

      case 'saveTx': {
        const sheet = getSheet(SHEETS.TX);
        const row = [
          String(payload.id || `t-${Date.now()}`),
          normalizeDateCell(payload.date),
          String(payload.type || 'keluar'),
          Number(payload.amount) || 0,
          String(payload.categoryId || ''),
          String(payload.walletId || ''),
          String(payload.toWalletId || ''),
          String(payload.note || ''),
          nowIso
        ];
        upsertRow(sheet, row[0], row);
        return jsonResponse({ ok: true, action, id: row[0], syncedAt: nowIso });
      }

      case 'deleteTx': {
        const sheet = getSheet(SHEETS.TX);
        const deleted = deleteRowById(sheet, payload.id);
        return jsonResponse({ ok: true, action, deleted, syncedAt: nowIso });
      }

      case 'saveWallet': {
        const sheet = getSheet(SHEETS.WALLETS);
        const row = [
          String(payload.id || `w-${Date.now()}`),
          String(payload.name || 'Dompet'),
          Number(payload.initialBalance) || 0,
          String(payload.icon || 'wallet'),
          String(payload.color || '#38BDF8')
        ];
        upsertRow(sheet, row[0], row);
        return jsonResponse({ ok: true, action, id: row[0], syncedAt: nowIso });
      }

      case 'deleteWallet': {
        const sheet = getSheet(SHEETS.WALLETS);
        const deleted = deleteRowById(sheet, payload.id);
        return jsonResponse({ ok: true, action, deleted, syncedAt: nowIso });
      }

      case 'saveCategory': {
        const sheet = getSheet(SHEETS.CATEGORIES);
        const row = [
          String(payload.id || `c-${Date.now()}`),
          String(payload.name || 'Kategori'),
          String(payload.type || 'keluar'),
          String(payload.icon || 'tag'),
          String(payload.color || '#94A3B8')
        ];
        upsertRow(sheet, row[0], row);
        return jsonResponse({ ok: true, action, id: row[0], syncedAt: nowIso });
      }

      case 'deleteCategory': {
        const sheet = getSheet(SHEETS.CATEGORIES);
        const deleted = deleteRowById(sheet, payload.id);
        return jsonResponse({ ok: true, action, deleted, syncedAt: nowIso });
      }

      case 'saveRecurring': {
        const sheet = getSheet(SHEETS.RECURRING);
        const row = [
          String(payload.id || `r-${Date.now()}`),
          String(payload.name || 'Pengeluaran Rutin'),
          Number(payload.amount) || 0,
          String(payload.categoryId || ''),
          String(payload.walletId || ''),
          Math.min(31, Math.max(1, Number(payload.dueDay) || 1)),
          payload.autoPost !== false,
          payload.active !== false
        ];
        upsertRow(sheet, row[0], row);
        return jsonResponse({ ok: true, action, id: row[0], syncedAt: nowIso });
      }

      case 'deleteRecurring': {
        const sheet = getSheet(SHEETS.RECURRING);
        const deleted = deleteRowById(sheet, payload.id);
        return jsonResponse({ ok: true, action, deleted, syncedAt: nowIso });
      }

      case 'saveSettings': {
        saveSettingsMap(payload);
        return jsonResponse({ ok: true, action, syncedAt: nowIso });
      }

      default:
        return jsonResponse({ ok: false, error: `Action tidak dikenal: ${action}` });
    }
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
