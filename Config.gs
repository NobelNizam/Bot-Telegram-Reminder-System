/**
 * Konfigurasi global aplikasi.
 * Simpan seluruh parameter sistem di satu tempat agar mudah dipelihara.
 */
const CONFIG = {
  TELEGRAM: {
    BOT_TOKEN: 'YOUR_BOT_TOKEN_HERE',
    CHAT_ID: 'YOUR_CHAT_ID_HERE',
    RETRY_ATTEMPTS: 3,
    RETRY_DELAY_MS: 1000
  },
  SHEETS: {
    ITEMS: 'ITEMS',
    GROUP_TAGS: 'GROUP-MENTION',
    LOG: 'LOG'
  },
  PRIORITY_RULES: [
    { keyword: 'URGENT', hours: 4, priority: 1 },
    { keyword: 'HIGH', hours: 8, priority: 2 },
    { keyword: 'MEDIUM', hours: 16, priority: 3 },
    { keyword: 'LOW', hours: 24, priority: 4 }
  ],
  HEADERS: {
    ITEMS: {
      NO: 'NO',
      ITEM_ID: 'ITEM_ID',
      CREATED_AT: 'CREATED_AT',
      GROUP_KEY: 'GROUP_KEY',
      STATUS: 'STATUS',
      CATEGORY: 'CATEGORY',
      DEADLINE_AT: 'DEADLINE_AT',
      LAST_ALERT: 'LAST_ALERT',
      PRIORITY_LABEL: 'PRIORITY_LABEL',
      ALERT_STATUS: 'ALERT_STATUS'
    },
    GROUP_TAGS: {
      GROUP_KEY: 'GROUP_KEY',
      OWNER_TAG: 'OWNER_TAG'
    },
    LOG: {
      DATE: 'DATE',
      ITEM: 'ITEM',
      RESULT: 'RESULT',
      MESSAGE: 'MESSAGE'
    }
  }
};
