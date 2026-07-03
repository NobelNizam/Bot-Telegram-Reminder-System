/**
 * Memformat objek Date menjadi string YYYY-MM-DD HH:mm:ss.
 * 
 * @param {Date} date Objek tanggal yang akan diformat.
 * @return {string} Hasil format tanggal berupa string, atau string kosong jika input tidak valid.
 */
function formatDate(date) {
  if (!date || !(date instanceof Date) || isNaN(date.getTime())) {
    return '';
  }
  
  const pad = (num) => String(num).padStart(2, '0');
  
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());
  
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

/**
 * Memastikan nilai adalah objek Date yang valid.
 * Jika berupa string atau angka, dicoba untuk diubah ke Date.
 * 
 * @param {*} value Nilai yang ingin diperiksa atau diubah.
 * @return {Date|null} Objek Date atau null jika tidak bisa diubah menjadi Date yang valid.
 */
function parseDate(value) {
  if (!value) {
    return null;
  }
  if (value instanceof Date) {
    return isNaN(value.getTime()) ? null : value;
  }
  
  const date = new Date(value);
  return isNaN(date.getTime()) ? null : date;
}

/**
 * Memformat objek Date menjadi string YYYY-MM-DD HH:mm (detail menit).
 * 
 * @param {Date} date Objek tanggal yang akan diformat.
 * @return {string} Hasil format tanggal berupa string, atau string kosong jika input tidak valid.
 */
function formatDateToMinutes(date) {
  if (!date || !(date instanceof Date) || isNaN(date.getTime())) {
    return '';
  }
  
  const pad = (num) => String(num).padStart(2, '0');
  
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}
