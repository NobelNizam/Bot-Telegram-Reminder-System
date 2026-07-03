/**
 * Pintu Masuk Utama Aplikasi (Entrypoint)
 * File ini berisi fungsi-fungsi trigger yang dipanggil secara otomatis oleh Google Apps Script.
 */

/**
 * Fungsi utama yang dipasang sebagai Hourly Time-Driven Trigger.
 * Menjalankan siklus pemrosesan data dan notifikasi.
 */
function run(isManual) {
  const now = new Date();
  
  // Jika dipicu secara otomatis (bukan manual /tarik), terapkan filter jam & hari operasional
  if (!isManual) {
    // 1. Cek Hari: getDay() mengembalikan 0 (Minggu) dan 6 (Sabtu)
    const day = now.getDay();
    if (day === 0 || day === 6) {
      console.log("Hari ini hari libur (Sabtu/Minggu). Eksekusi dinonaktifkan.");
      return "Hari ini hari libur (Sabtu/Minggu). Eksekusi dinonaktifkan.";
    }
    
    // 2. Cek Jam: getHours() mengembalikan jam dalam format 24 jam (0 - 23)
    // Operasional: jam 10 pagi (10:00) s.d jam 7 malam (19:59)
    const hours = now.getHours();
    if (hours < 10 || hours > 19) {
      console.log(`Waktu saat ini (${hours}:00) di luar jam operasional (10:00 - 19:59). Eksekusi dinonaktifkan.`);
      return `Waktu saat ini (${hours}:00) di luar jam operasional (10:00 - 19:59). Eksekusi dinonaktifkan.`;
    }
  }

  try {
    processAlertCycle();
    return "🔄 Pemrosesan data berhasil dijalankan.";
  } catch (error) {
    // Penanganan error tingkat global jika terjadi kegagalan fatal yang menghentikan eksekusi
    console.error(`CRITICAL SYSTEM FAILURE: ${error.message}\nStack: ${error.stack}`);
    
    // Pastikan log kegagalan sistem tercatat di sheet LOG
    try {
      logError('SYSTEM', `Fatal execution error: ${error.message}`);
      appendLogs(getLogs());
      clearLogs();
    } catch (logErrorObj) {
      console.error(`Gagal menulis log kegagalan sistem ke spreadsheet: ${logErrorObj.message}`);
    }
    return `❌ Gagal memproses data: ${error.message}`;
  }
}

function registerWebhook() {
  const token = CONFIG.TELEGRAM.BOT_TOKEN;
  const webAppUrl = "weburl";
  const url = `https://api.telegram.org/bot${token}/setWebhook?url=${webAppUrl}`;
  const response = UrlFetchApp.fetch(url);
  console.log(response.getContentText());
}

/**
 * Membuat pemicu waktu (Trigger) otomatis setiap 30 menit jika belum ada.
 * Mengembalikan string pesan status untuk konfirmasi Webhook.
 * 
 * @return {string} Pesan status hasil operasi.
 */
function setupTrigger() {
  const functionName = 'run';
  
  // Dapatkan semua trigger yang ada saat ini
  const triggers = ScriptApp.getProjectTriggers();
  const triggerExists = triggers.some(trigger => trigger.getHandlerFunction() === functionName);
  
  if (triggerExists) {
    console.log(`Trigger untuk fungsi '${functionName}' sudah terpasang.`);
    return `🕒 Pemicu otomatis sudah aktif dan berjalan setiap 30 menit.`;
  }
  
  // Buat trigger waktu setiap 30 menit
  ScriptApp.newTrigger(functionName)
    .timeBased()
    .everyMinutes(30)
    .create();
  
  console.log(`Trigger baru berhasil dibuat: Fungsi '${functionName}' akan dijalankan setiap 30 menit.`);
  return `✅ Pemicu otomatis aktif. Sistem akan memproses data setiap 30 menit pada jam operasional (Senin-Jumat, 10:00 - 19:59).`;
}

/**
 * Menghapus trigger otomatis yang sudah ada.
 * Mengembalikan string pesan status untuk konfirmasi Webhook.
 * 
 * @return {string} Pesan status hasil operasi.
 */
function deleteTrigger() {
  const functionName = 'run';
  const triggers = ScriptApp.getProjectTriggers();
  let deletedCount = 0;
  
  triggers.forEach(trigger => {
    if (trigger.getHandlerFunction() === functionName) {
      ScriptApp.deleteTrigger(trigger);
      deletedCount++;
      console.log(`Trigger untuk fungsi '${functionName}' berhasil dihapus.`);
    }
  });
  
  if (deletedCount > 0) {
    return `🛑 Pemicu otomatis berhasil dinonaktifkan. Sistem tidak akan berjalan hingga diaktifkan kembali dengan perintah /start.`;
  } else {
    return `⚠️ Tidak ada pemicu aktif yang ditemukan untuk dinonaktifkan.`;
  }
}

/**
 * Fungsi Webhook untuk menerima pesan masuk dari Telegram (HTTP POST).
 */
function doPost(e) {
  try {
    // 1. Ambil data JSON dari kiriman Telegram
    const data = JSON.parse(e.postData.contents);
    
    // Pastikan data memiliki objek message dan teks
    if (data.message && data.message.text) {
      const text = data.message.text.trim();
      const chatId = data.message.chat.id.toString();
      
      // 🛡️ VALIDASI KEAMANAN: Abaikan jika pesan bukan berasal dari grup resmi Anda
      if (chatId !== CONFIG.TELEGRAM.CHAT_ID) {
        console.warn(`Aktivitas mencurigakan: Menerima request dari chat ID asing: ${chatId}`);
        return HtmlService.createHtmlOutput("Unauthorized");
      }
      
      // 2. Navigasi command dari pengguna
      if (text.startsWith("/halo")) {
        const replyMessage = "👋 Halo! Sistem notifikasi aktif dan terhubung ke grup ini. 🚀";
        sendTelegramMessage(replyMessage, chatId);
      } else if (text.startsWith("/start")) {
        const replyMessage = setupTrigger();
        sendTelegramMessage(replyMessage, chatId);
      } else if (text.startsWith("/stop")) {
        const replyMessage = deleteTrigger();
        sendTelegramMessage(replyMessage, chatId);
      } else if (text.startsWith("/tarik")) {
        const replyMessage = run(true); // Pemicuan manual (mengabaikan filter waktu/hari)
        sendTelegramMessage(replyMessage, chatId);
      } else if (text.startsWith("/delete")) {
        const userMessageId = data.message.message_id;
        
        // Periksa apakah pesan membalas pesan lain (reply)
        if (data.message.reply_to_message) {
          const targetMessageId = data.message.reply_to_message.message_id;
          
          // Pastikan pesan yang dibalas dikirim oleh Bot itu sendiri
          if (data.message.reply_to_message.from && data.message.reply_to_message.from.is_bot) {
            deleteTelegramMessage(chatId, targetMessageId); // Hapus pesan bot
            deleteTelegramMessage(chatId, userMessageId);   // Hapus pesan perintah user
          } else {
            // Jika membalas pesan orang lain (bukan bot), beri peringatan lalu hapus
            const warningMsg = "⚠️ Perintah <code>/delete</code> hanya untuk pesan yang dikirim oleh bot.";
            const token = CONFIG.TELEGRAM.BOT_TOKEN;
            const url = `https://api.telegram.org/bot${token}/sendMessage?chat_id=${chatId}&text=${encodeURIComponent(warningMsg)}&parse_mode=HTML`;
            try {
              const res = UrlFetchApp.fetch(url);
              if (res.getResponseCode() === 200) {
                const resData = JSON.parse(res.getContentText());
                const warningMessageId = resData.result.message_id;
                Utilities.sleep(3000); // Tunggu 3 detik
                deleteTelegramMessage(chatId, warningMessageId);
                deleteTelegramMessage(chatId, userMessageId);
              }
            } catch (err) {
              console.error(err);
            }
          }
        } else {
          // Jika mengetik /delete tanpa me-reply, berikan instruksi lalu hapus
          const instructionMsg = "ℹ️ Balas pesan bot yang ingin dihapus, lalu ketik <code>/delete</code>.";
          const token = CONFIG.TELEGRAM.BOT_TOKEN;
          const url = `https://api.telegram.org/bot${token}/sendMessage?chat_id=${chatId}&text=${encodeURIComponent(instructionMsg)}&parse_mode=HTML`;
          try {
            const res = UrlFetchApp.fetch(url);
            if (res.getResponseCode() === 200) {
              const resData = JSON.parse(res.getContentText());
              const warningMessageId = resData.result.message_id;
              Utilities.sleep(5000); // Tunggu 5 detik agar terbaca
              deleteTelegramMessage(chatId, warningMessageId);
              deleteTelegramMessage(chatId, userMessageId);
            }
          } catch (err) {
            console.error(err);
          }
        }
      }
    }
  } catch (error) {
    console.error("Gagal memproses webhook: " + error.message);
  }
  
  // Selalu kembalikan respon OK ke Telegram
  return HtmlService.createHtmlOutput("OK");
}
