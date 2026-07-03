# Bot Telegram Reminder System

Sistem otomatis berbasis Google Apps Script untuk mengambil data di Google Sheets dan mengirim pengingat ke grup/chat Telegram.

Proyek ini awalnya dibuat berdasarkan pengalaman saya magang di PT Telkom Infrastruktur Indonesia District Lampung untuk otomatisasi sistem pengingat pesanan demi mempermudah proses. Versi ini adalah open source.

## Fitur Utama

- Monitoring data dari google sheet
- Klasifikasi Data otomatis dari keyword tertentu
- Perhitungan logika bisnis otomatis
- Pengiriman notifikasi Telegram dengan retry otomatis
- Update data tiket dan log secara batch ke sheet `LOG`
- Trigger otomatis jam operasional (mis. Senin-Jumat, 10:00-19:59)
- Webhook command dari Telegram (`/halo`, `/start`, `/stop`, `/tarik`, `/delete`)
- dan banyak fitur yang masih bisa dikembangkan untuk sistem terintegrasi

## Arsitektur

Proyek menggunakan pola **Service Layer**:

`Main -> SheetService -> Business Services -> TelegramService -> Logger`

### Struktur Berkas

| File | Fungsi |
|---|---|
| `Main.gs` | Entrypoint, trigger, webhook command |
| `Config.gs` | Konfigurasi global (sheet, header, telegram, keyword) |
| `SheetService.gs` | Operasi baca/tulis Google Sheets |
| `RuleService.gs` | Parsing keyword & perhitungan waktu |
| `NotificationService.gs` | Orkestrasi proses notifikasi |
| `TelegramService.gs` | Integrasi Telegram Bot API |
| `Logger.gs` | Koleksi log sukses/gagal |
| `Utils.gs` | Helper tanggal/parsing |
| `TestRules.gs` | Unit test fungsi rules & notifikasi |

## Struktur Spreadsheet

### 1. Sheet `DATA UTAMA`

Header disesuaikan dengan data dan logika bisnis yang ada.

### 2. Sheet `DATA MENTION @username`

Contoh Header:

`UNIT, Tags`

### 3. Sheet `LOG`

Contoh Header:

`DATE, DATA, RESULT, MESSAGE`

> Sistem membaca kolom berdasarkan **nama header**, bukan nomor kolom, sehingga urutan kolom tetap aman saat diubah. Jumlah sheet disesuaikan kembali.

## Setup

### 1. Buat Project Apps Script

1. Buka [Google Apps Script](https://script.google.com/)
2. Buat project baru
3. Salin semua file `.gs` dari repository ini ke project Apps Script

### 2. Hubungkan ke Google Spreadsheet

1. Siapkan spreadsheet dengan sheet yang disesuaikan
2. Pastikan header kolom sesuai bagian **Struktur Spreadsheet** anda
3. Attach script ke spreadsheet yang aktif (container-bound), atau sesuaikan akses sheet jika standalone


## Cara Menjalankan

### Trigger utama

- Run Function di Google Apps Script `run()` atau `setupTrigger()` untuk proses otomatis dan `/start` dari Telegram.

### Command Telegram

- `/halo` — cek koneksi bot ke grup
- `/start` — aktifkan trigger otomatis
- `/stop` — nonaktifkan trigger otomatis
- `/tarik` — jalankan proses manual sekarang
- `/delete` — hapus pesan bot (dengan reply ke pesan bot)

## Testing

Jalankan fungsi berikut dari Apps Script Editor untuk testing dengan data:

```javascript
runTests()
```

Cakupan test saat ini:

- Parsing keyword
- Prioritas multi-keyword
- Perhitungan logika bisnis
- Logika kelayakan kirim notifikasi
- Format pesan

## Lisensi

MIT License.
