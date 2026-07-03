/**
 * Berkas unit test sederhana.
 * Jalankan runTests() dari editor Apps Script.
 */
function runTests() {
  console.log('=== Mulai unit test ===');

  let successCount = 0;
  let failCount = 0;
  const assert = (name, condition) => {
    if (condition) {
      console.log(`[PASS] ${name}`);
      successCount++;
      return;
    }
    console.error(`[FAIL] ${name}`);
    failCount++;
  };

  const sampleA = 'ITEM-001 HIGH PRIORITY';
  const sampleB = 'ITEM-002 URGENT ACTION';
  const sampleC = 'ITEM-003 LOW RISK but URGENT';
  const sampleD = 'ITEM-004 NORMAL';

  assert('Keyword HIGH menghasilkan 8 jam', getDeadlineHoursFromName(sampleA) === 8);
  assert('Keyword URGENT menghasilkan 4 jam', getDeadlineHoursFromName(sampleB) === 4);
  assert('Prioritas memilih URGENT di atas LOW', getDeadlineHoursFromName(sampleC) === 4);
  assert('Tanpa keyword menghasilkan null', getDeadlineHoursFromName(sampleD) === null);

  const createdAt = new Date('2026-07-02T08:00:00+07:00');
  const now = new Date('2026-07-02T10:00:00+07:00');
  const deadlineA = new Date('2026-07-02T14:00:00+07:00');
  const remA = calculateRemainingHours(deadlineA, createdAt, sampleA, 'STANDARD', now);
  const remB = calculateRemainingHours(null, createdAt, sampleA, 'STANDARD', now);
  const remC = calculateRemainingHours(null, createdAt, sampleD, 'STANDARD', now);
  const remD = calculateRemainingHours(null, createdAt, sampleA, 'BACKEND', now);

  assert('Sisa jam dari deadline langsung = 4', remA === 4);
  assert('Sisa jam dinamis dari keyword HIGH = 6', remB === 6);
  assert('Tanpa deadline & keyword = 999', remC === 999);
  assert('Kategori non-standard pakai default 4 jam', remD === 2);

  const newRecord = { alertStatus: '' };
  const sentRecord = { alertStatus: 'SENT' };
  const failedRecord = { alertStatus: 'FAILED' };
  assert('Status kosong boleh dikirim', shouldSendAlert(newRecord) === true);
  assert('Status SENT tidak dikirim ulang', shouldSendAlert(sentRecord) === false);
  assert('Status FAILED dicoba ulang', shouldSendAlert(failedRecord) === true);

  const message = buildTelegramMessage(
    {
      itemId: 'ITEM-001 HIGH PRIORITY',
      createdAt: new Date('2026-07-02T08:00:00+07:00'),
      category: 'STANDARD',
      status: 'OPEN',
      deadlineAt: new Date('2026-07-02T16:00:00+07:00'),
      priorityLabel: 'HIGH'
    },
    2,
    '@owner'
  );
  assert('Pesan mengandung ID', message.indexOf('ITEM-001') !== -1);
  assert('Pesan mengandung label prioritas', message.indexOf('HIGH') !== -1);

  console.log(`=== Selesai unit test: ${successCount} PASS, ${failCount} FAIL ===`);
}
