/**
 * Layanan spreadsheet.
 * Menangani operasi baca dan tulis data secara batch.
 */

/**
 * Membaca semua item dari sheet utama.
 *
 * @return {Array<Object>} Daftar item.
 */
function readItems() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheetName = CONFIG.SHEETS.ITEMS;
  const sheet = ss.getSheetByName(sheetName);

  if (!sheet) {
    throw new Error(`Sheet '${sheetName}' tidak ditemukan.`);
  }

  const lastRow = sheet.getLastRow();
  const lastColumn = sheet.getLastColumn();
  if (lastRow <= 1) {
    return [];
  }

  const values = sheet.getRange(1, 1, lastRow, lastColumn).getValues();
  const headers = values[0];
  const headerMap = {};
  headers.forEach((header, index) => {
    headerMap[header.toString().trim()] = index;
  });

  const requiredHeaders = CONFIG.HEADERS.ITEMS;
  for (const key in requiredHeaders) {
    const headerName = requiredHeaders[key];
    if (headerMap[headerName] === undefined) {
      throw new Error(`Kolom '${headerName}' tidak ditemukan di '${sheetName}'.`);
    }
  }

  const items = [];
  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    const record = {
      rowIndex: i + 1,
      no: row[headerMap[requiredHeaders.NO]],
      itemId: row[headerMap[requiredHeaders.ITEM_ID]] ? row[headerMap[requiredHeaders.ITEM_ID]].toString().trim() : '',
      createdAt: parseDate(row[headerMap[requiredHeaders.CREATED_AT]]),
      groupKey: row[headerMap[requiredHeaders.GROUP_KEY]] ? row[headerMap[requiredHeaders.GROUP_KEY]].toString().trim() : '',
      status: row[headerMap[requiredHeaders.STATUS]] ? row[headerMap[requiredHeaders.STATUS]].toString().trim() : '',
      category: row[headerMap[requiredHeaders.CATEGORY]] ? row[headerMap[requiredHeaders.CATEGORY]].toString().trim() : '',
      deadlineAt: parseDate(row[headerMap[requiredHeaders.DEADLINE_AT]]),
      lastAlert: parseDate(row[headerMap[requiredHeaders.LAST_ALERT]]),
      priorityLabel: row[headerMap[requiredHeaders.PRIORITY_LABEL]] ? row[headerMap[requiredHeaders.PRIORITY_LABEL]].toString().trim() : '',
      alertStatus: row[headerMap[requiredHeaders.ALERT_STATUS]] ? row[headerMap[requiredHeaders.ALERT_STATUS]].toString().trim() : ''
    };

    if (record.itemId) {
      items.push(record);
    }
  }

  return items;
}

/**
 * Membaca mapping group ke owner tag dari sheet referensi.
 *
 * @return {Object} Mapping { groupKey: ownerTag }.
 */
function readGroupTags() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheetName = CONFIG.SHEETS.GROUP_TAGS;
  const sheet = ss.getSheetByName(sheetName);

  if (!sheet) {
    throw new Error(`Sheet '${sheetName}' tidak ditemukan.`);
  }

  const lastRow = sheet.getLastRow();
  const lastColumn = sheet.getLastColumn();
  if (lastRow <= 1) {
    return {};
  }

  const values = sheet.getRange(1, 1, lastRow, lastColumn).getValues();
  const headers = values[0];
  const headerMap = {};
  headers.forEach((header, index) => {
    headerMap[header.toString().trim()] = index;
  });

  const requiredHeaders = CONFIG.HEADERS.GROUP_TAGS;
  if (headerMap[requiredHeaders.GROUP_KEY] === undefined || headerMap[requiredHeaders.OWNER_TAG] === undefined) {
    throw new Error(`Kolom mapping wajib tidak lengkap di '${sheetName}'.`);
  }

  const tagMap = {};
  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    const groupKey = row[headerMap[requiredHeaders.GROUP_KEY]] ? row[headerMap[requiredHeaders.GROUP_KEY]].toString().trim() : '';
    const ownerTag = row[headerMap[requiredHeaders.OWNER_TAG]] ? row[headerMap[requiredHeaders.OWNER_TAG]].toString().trim() : '';
    if (groupKey) {
      tagMap[groupKey] = ownerTag;
    }
  }

  return tagMap;
}

/**
 * Update item yang berubah ke sheet utama secara batch.
 *
 * @param {Array<Object>} updatedItems Daftar item yang berubah.
 */
function updateItems(updatedItems) {
  if (!updatedItems || updatedItems.length === 0) {
    return;
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheetName = CONFIG.SHEETS.ITEMS;
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    throw new Error(`Sheet '${sheetName}' tidak ditemukan untuk update.`);
  }

  const lastRow = sheet.getLastRow();
  const lastColumn = sheet.getLastColumn();
  const values = sheet.getRange(1, 1, lastRow, lastColumn).getValues();
  const headers = values[0];
  const headerMap = {};
  headers.forEach((header, index) => {
    headerMap[header.toString().trim()] = index;
  });

  const h = CONFIG.HEADERS.ITEMS;
  updatedItems.forEach(record => {
    const idx = record.rowIndex - 1;
    if (idx > 0 && idx < values.length) {
      values[idx][headerMap[h.DEADLINE_AT]] = record.deadlineAt ? formatDate(record.deadlineAt) : '';
      values[idx][headerMap[h.LAST_ALERT]] = record.lastAlert ? formatDateToMinutes(record.lastAlert) : '';
      values[idx][headerMap[h.PRIORITY_LABEL]] = record.priorityLabel;
      values[idx][headerMap[h.ALERT_STATUS]] = record.alertStatus;
    }
  });

  sheet.getRange(1, 1, lastRow, lastColumn).setValues(values);
}

/**
 * Menulis log ke sheet log secara batch.
 *
 * @param {Array<Object>} logs Daftar log.
 */
function appendLogs(logs) {
  if (!logs || logs.length === 0) {
    return;
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheetName = CONFIG.SHEETS.LOG;
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    throw new Error(`Sheet '${sheetName}' tidak ditemukan untuk log.`);
  }

  const lastRow = sheet.getLastRow();
  const lastColumn = sheet.getLastColumn();
  const headers = sheet.getRange(1, 1, 1, Math.max(lastColumn, 4)).getValues()[0];
  const headerMap = {};
  headers.forEach((header, index) => {
    headerMap[header.toString().trim()] = index;
  });

  const h = CONFIG.HEADERS.LOG;
  const rows = logs.map(log => {
    const row = new Array(headers.length || 4).fill('');
    row[headerMap[h.DATE] !== undefined ? headerMap[h.DATE] : 0] = log.date;
    row[headerMap[h.ITEM] !== undefined ? headerMap[h.ITEM] : 1] = log.item;
    row[headerMap[h.RESULT] !== undefined ? headerMap[h.RESULT] : 2] = log.result;
    row[headerMap[h.MESSAGE] !== undefined ? headerMap[h.MESSAGE] : 3] = log.message;
    return row;
  });

  sheet.getRange(lastRow + 1, 1, rows.length, rows[0].length).setValues(rows);
}
