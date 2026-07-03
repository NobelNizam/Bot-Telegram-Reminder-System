/**
 * Layanan aturan prioritas.
 * Menentukan durasi target dari nama item dan menghitung sisa waktu.
 */

/**
 * Ambil durasi target (jam) dari nama item berdasarkan keyword prioritas.
 *
 * @param {string} itemName Nama item.
 * @return {number|null} Durasi dalam jam atau null jika tidak ada keyword cocok.
 */
function getDeadlineHoursFromName(itemName) {
  if (!itemName) {
    return null;
  }

  const rules = CONFIG.PRIORITY_RULES || [];
  const nameUpper = itemName.toUpperCase();
  let selected = null;

  rules.forEach(rule => {
    const keywordUpper = rule.keyword.toUpperCase();
    if (nameUpper.indexOf(keywordUpper) !== -1) {
      if (!selected || rule.priority < selected.priority) {
        selected = rule;
      }
    }
  });

  return selected ? selected.hours : null;
}

/**
 * Hitung sisa waktu menuju deadline dalam jam desimal.
 *
 * @param {Date|string|null} deadlineAt Nilai deadline dari sheet.
 * @param {Date|string|null} createdAt Waktu awal item.
 * @param {string} itemName Nama item.
 * @param {string} category Kategori item.
 * @param {Date} [now] Waktu acuan.
 * @return {number} Sisa waktu (jam).
 */
function calculateRemainingHours(deadlineAt, createdAt, itemName, category, now) {
  const current = now || new Date();
  let target = parseDate(deadlineAt);

  if (!target) {
    const created = parseDate(createdAt);
    if (created) {
      const categoryUpper = category ? category.toUpperCase().trim() : '';
      if (categoryUpper !== '' && categoryUpper !== 'STANDARD') {
        target = new Date(created.getTime() + (4 * 60 * 60 * 1000));
      } else if (itemName) {
        const hours = getDeadlineHoursFromName(itemName);
        if (hours !== null) {
          target = new Date(created.getTime() + (hours * 60 * 60 * 1000));
        }
      }
    }
  }

  if (!target) {
    return 999;
  }

  return (target.getTime() - current.getTime()) / (1000 * 60 * 60);
}

/**
 * Ambil label prioritas dari nama item.
 *
 * @param {string} itemName Nama item.
 * @return {string} Label prioritas.
 */
function getPriorityLabelFromName(itemName) {
  if (!itemName) {
    return '';
  }

  const rules = CONFIG.PRIORITY_RULES || [];
  const nameUpper = itemName.toUpperCase();
  let selected = null;

  rules.forEach(rule => {
    const keywordUpper = rule.keyword.toUpperCase();
    if (nameUpper.indexOf(keywordUpper) !== -1) {
      if (!selected || rule.priority < selected.priority) {
        selected = rule;
      }
    }
  });

  return selected ? selected.keyword : '';
}
