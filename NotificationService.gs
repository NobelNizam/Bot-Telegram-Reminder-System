/**
 * Layanan notifikasi.
 * Mengatur kelayakan kirim, format pesan, dan siklus pemrosesan.
 */

/**
 * Cek apakah item perlu dikirim notifikasi.
 *
 * @param {Object} record Data item.
 * @return {boolean} True jika layak dikirim.
 */
function shouldSendAlert(record) {
  return !record.alertStatus || record.alertStatus === 'FAILED';
}

/**
 * Membentuk pesan Telegram dengan format HTML.
 *
 * @param {Object} record Data item.
 * @param {number} remainingHours Sisa jam.
 * @param {string} ownerTag Tag pemilik.
 * @return {string} Pesan siap kirim.
 */
function buildTelegramMessage(record, remainingHours, ownerTag) {
  const createdStr = formatDate(record.createdAt);
  const categoryStr = record.category || '<i>N/A</i>';
  const statusStr = record.status || '<i>N/A</i>';
  const deadlineStr = record.deadlineAt ? formatDate(record.deadlineAt) : '<i>N/A</i>';
  const priorityStr = record.priorityLabel || 'GENERAL';
  const ownerStr = ownerTag || '<i>Belum diatur</i>';
  const pad = num => String(num).padStart(2, '0');

  let remainStr = '00:00:00';
  if (remainingHours > 0) {
    const secs = Math.max(0, Math.round(remainingHours * 3600));
    remainStr = `${pad(Math.floor(secs / 3600))}:${pad(Math.floor((secs % 3600) / 60))}:${pad(secs % 60)}`;
  }

  let durationStr = '<i>N/A</i>';
  if (record.createdAt) {
    const elapsed = Math.max(0, Math.round((new Date().getTime() - record.createdAt.getTime()) / 1000));
    durationStr = `${pad(Math.floor(elapsed / 3600))}:${pad(Math.floor((elapsed % 3600) / 60))}:${pad(elapsed % 60)}`;
  }

  return `⚠️ <b>PENGINGAT DATA ${priorityStr.toUpperCase()}</b> ⚠️

<b>ID:</b> <code>${record.itemId}</code>
<b>Kategori:</b> ${categoryStr}
<b>Status:</b> ${statusStr}
<b>Sisa Waktu:</b> ${remainStr}
<b>Durasi:</b> ${durationStr}
<b>Dibuat:</b> ${createdStr}
<b>Deadline:</b> ${deadlineStr}

<b>Penanggung Jawab:</b> ${ownerStr}
Mohon ditindaklanjuti.`;
}

/**
 * Menjalankan satu siklus pemrosesan notifikasi.
 */
function processAlertCycle() {
  const now = new Date();
  console.log(`=== Mulai proses data: ${formatDate(now)} ===`);

  let items;
  let ownerMap;
  try {
    items = readItems();
    ownerMap = readGroupTags();
  } catch (error) {
    logError('SYSTEM', `Gagal membaca spreadsheet: ${error.message}`);
    appendLogs(getLogs());
    clearLogs();
    throw error;
  }

  const updatedItems = [];
  let sentCount = 0;

  items.forEach(record => {
    let changed = false;

    if (!record.deadlineAt && record.createdAt && record.itemId) {
      const categoryUpper = record.category ? record.category.toUpperCase().trim() : '';
      if (categoryUpper !== '' && categoryUpper !== 'STANDARD') {
        record.deadlineAt = new Date(record.createdAt.getTime() + (4 * 60 * 60 * 1000));
        changed = true;
      } else {
        const hours = getDeadlineHoursFromName(record.itemId);
        if (hours !== null) {
          record.deadlineAt = new Date(record.createdAt.getTime() + (hours * 60 * 60 * 1000));
          changed = true;
        }
      }
    }

    const expectedLabel = getPriorityLabelFromName(record.itemId);
    if (record.priorityLabel !== expectedLabel) {
      record.priorityLabel = expectedLabel;
      changed = true;
    }

    if (shouldSendAlert(record)) {
      const remainingHours = calculateRemainingHours(record.deadlineAt, record.createdAt, record.itemId, record.category, now);
      const ownerTag = ownerMap[record.groupKey] || '';
      const message = buildTelegramMessage(record, remainingHours, ownerTag);
      try {
        if (sendTelegramMessage(message)) {
          record.lastAlert = now;
          record.alertStatus = 'SENT';
          changed = true;
          sentCount++;
          logSuccess(record.itemId, `Notifikasi terkirim. Owner: ${ownerTag || 'N/A'}`);
        }
      } catch (error) {
        record.alertStatus = 'FAILED';
        changed = true;
        logError(record.itemId, `Gagal kirim notifikasi: ${error.message}`);
      }
    }

    if (changed) {
      updatedItems.push(record);
    }
  });

  if (sentCount === 0) {
    const fallbackMessage = 'Tidak ada perubahan baru dalam siklus ini.';
    try {
      if (sendTelegramMessage(fallbackMessage)) {
        logSuccess('SYSTEM', 'Pesan fallback terkirim.');
      }
    } catch (error) {
      logError('SYSTEM', `Gagal kirim fallback: ${error.message}`);
    }
  }

  try {
    if (updatedItems.length > 0) {
      updateItems(updatedItems);
      console.log(`Berhasil update ${updatedItems.length} baris.`);
    }
    const logs = getLogs();
    if (logs.length > 0) {
      appendLogs(logs);
      clearLogs();
    }
  } catch (error) {
    console.error(`Gagal menulis perubahan: ${error.message}`);
  }

  console.log('=== Selesai proses data ===');
}
