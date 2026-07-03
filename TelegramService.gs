/**
 * Layanan Telegram (Telegram Service)
 * Menangani pengiriman notifikasi pesan ke Telegram Bot API dengan mekanisme retry.
 */

/**
 * Mengirimkan pesan teks ke grup Telegram yang dikonfigurasi.
 * Memiliki mekanisme percobaan kembali (retry) hingga 3 kali jika terjadi gangguan jaringan.
 * 
 * @param {string} messageText Isi pesan notifikasi.
 * @return {boolean} True jika pesan berhasil dikirim.
 */
function sendTelegramMessage(messageText, customChatId) {
  const token = CONFIG.TELEGRAM.BOT_TOKEN;
  const chatId = customChatId || CONFIG.TELEGRAM.CHAT_ID;
  
  if (!token || token === 'YOUR_BOT_TOKEN_HERE') {
    throw new Error('Telegram BOT_TOKEN belum dikonfigurasi di Config.gs');
  }
  if (!chatId || chatId === 'YOUR_CHAT_ID_HERE') {
    throw new Error('Telegram CHAT_ID belum dikonfigurasi di Config.gs');
  }
  
  const url = `https://api.telegram.org/bot${token}/sendMessage`;
  const payload = {
    chat_id: chatId,
    text: messageText,
    parse_mode: 'HTML'
  };
  
  const options = {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };
  
  let attempts = 0;
  const maxAttempts = CONFIG.TELEGRAM.RETRY_ATTEMPTS || 3;
  const delayMs = CONFIG.TELEGRAM.RETRY_DELAY_MS || 1000;
  
  while (attempts < maxAttempts) {
    attempts++;
    try {
      const response = UrlFetchApp.fetch(url, options);
      const statusCode = response.getResponseCode();
      const responseText = response.getContentText();
      
      if (statusCode === 200) {
        const responseData = JSON.parse(responseText);
        if (responseData.ok) {
          return true;
        } else {
          throw new Error(`Telegram API Error: ${responseData.description}`);
        }
      } else {
        throw new Error(`HTTP Error Status: ${statusCode}. Response: ${responseText}`);
      }
    } catch (error) {
      console.warn(`Percobaan mengirim Telegram ke-${attempts} gagal. Error: ${error.message}`);
      
      if (attempts >= maxAttempts) {
        // Jangan sertakan payload asli atau url lengkap di string error untuk keamanan token
        throw new Error(`Gagal mengirim notifikasi Telegram setelah ${maxAttempts} kali percobaan: ${error.message}`);
      }
      
      Utilities.sleep(delayMs);
    }
  }
  
  return false;
}

/**
 * Menghapus pesan tertentu dari chat/grup Telegram.
 * 
 * @param {string} chatId ID grup/chat Telegram.
 * @param {number|string} messageId ID pesan yang ingin dihapus.
 * @return {boolean} True jika pesan berhasil dihapus.
 */
function deleteTelegramMessage(chatId, messageId) {
  const token = CONFIG.TELEGRAM.BOT_TOKEN;
  if (!token || token === 'YOUR_BOT_TOKEN_HERE') {
    throw new Error('Telegram BOT_TOKEN belum dikonfigurasi di Config.gs');
  }
  
  const url = `https://api.telegram.org/bot${token}/deleteMessage`;
  const payload = {
    chat_id: chatId,
    message_id: Number(messageId)
  };
  
  const options = {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };
  
  try {
    const response = UrlFetchApp.fetch(url, options);
    return response.getResponseCode() === 200;
  } catch (error) {
    console.error(`Gagal menghapus pesan Telegram: ${error.message}`);
    return false;
  }
}
