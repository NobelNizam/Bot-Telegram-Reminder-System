/**
 * Layanan Pencatatan Log (Logging Service)
 * Digunakan untuk mengumpulkan log eksekusi selama proses berjalan.
 */

// Array memori global untuk menampung baris log sebelum di-flush secara batch ke spreadsheet
const logQueue = [];

/**
 * Mencatat log sukses ke antrean memori dan Apps Script console.
 * 
 * @param {string} itemId Nomor atau ID item.
 * @param {string} message Pesan detail mengenai kesuksesan.
 */
function logSuccess(itemId, message) {
  const logEntry = {
    date: new Date(),
    item: itemId,
    result: 'SUCCESS',
    message: message
  };
  logQueue.push(logEntry);
  console.log(`[SUCCESS] Item: ${itemId} - Message: ${message}`);
}

/**
 * Mencatat log error ke antrean memori dan Apps Script console.
 * Secara otomatis membersihkan token bot dan chat ID dari pesan error demi keamanan.
 * 
 * @param {string} itemId Nomor atau ID item.
 * @param {string} errorMessage Pesan detail mengenai kegagalan.
 */
function logError(itemId, errorMessage) {
  // Sensor token bot Telegram jika tidak sengaja tercetak di error message
  let sanitizedError = errorMessage;
  if (CONFIG.TELEGRAM.BOT_TOKEN && CONFIG.TELEGRAM.BOT_TOKEN !== 'YOUR_BOT_TOKEN_HERE') {
    sanitizedError = sanitizedError.replace(new RegExp(CONFIG.TELEGRAM.BOT_TOKEN, 'g'), '[BOT_TOKEN_REDACTED]');
  }
  if (CONFIG.TELEGRAM.CHAT_ID && CONFIG.TELEGRAM.CHAT_ID !== 'YOUR_CHAT_ID_HERE') {
    sanitizedError = sanitizedError.replace(new RegExp(CONFIG.TELEGRAM.CHAT_ID, 'g'), '[CHAT_ID_REDACTED]');
  }
  
  const logEntry = {
    date: new Date(),
    item: itemId,
    result: 'FAILED',
    message: sanitizedError
  };
  logQueue.push(logEntry);
  console.error(`[FAILED] Item: ${itemId} - Message: ${sanitizedError}`);
}

/**
 * Mengambil seluruh antrean log yang telah dikumpulkan.
 * 
 * @return {Array<Object>} Array berisi objek log yang siap ditulis ke spreadsheet.
 */
function getLogs() {
  return logQueue;
}

/**
 * Mengosongkan antrean log.
 */
function clearLogs() {
  logQueue.length = 0;
}
