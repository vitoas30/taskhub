# TaskHub+ | Fullstack Development Test

Aplikasi manajemen tugas (Task Management System) yang dibangun dengan standar industri menggunakan **Laravel 10.x** sebagai Backend API dan **React.js** sebagai Frontend.

## 🚀 Fitur Utama
- **CRUD Task** dengan prefix judul otomatis (Personalization).
- **Filtering & Sorting**: Berdasarkan prioritas dan tenggat waktu.
- **Reminder System**: API khusus untuk melihat tugas H-1 deadline (WIB).
- **Security**: Autentikasi menggunakan Laravel Sanctum.
- **Custom Logic**: Penandaan otomatis `butuh_perhatian` untuk keyword tertentu.
- **Working Hours Check**: Alert sistem jika di luar jam kerja (08:00 - 17:00 WIB).

## 🛠️ Tech Stack
- **Backend**: Laravel 10 (PHP 8.x)
- **Frontend**: React.js (Context API for state management)
- **Database**: MySQL
- **CLI**: Node.js (Tool Reminder khusus)

---

## 🎨 Design & Sketch
- **Link Sketsa UI (Figma/Manual)**: [KLIK DI SINI UNTUK MELIHAT SKETSA](https://www.figma.com/design/yHJeamEd9n5YDlpgSEYTTL/TaskHub-?node-id=4-40&t=pwGmMUW4Ey7PQaK3-1)


## 🏁 Jawaban Refleksi (Wajib)

### 1. Apa tantangan paling sulit saat membuat test ini?
Tantangan tersulit adalah memastikan konsistensi **"Personalization Context"** di seluruh layer aplikasi. Menjaga disiplin penamaan variabel dengan prefix personal (`vito_`) di Backend (PHP) maupun Frontend (JavaScript) sambil tetap mengikuti best practices framework adalah latihan yang baik untuk ketelitian dan kepemilikan kode. Selain itu, sinkronasi format tanggal `dd/mm/yyyy` antara display UI dan storage database memerlukan penanganan Carbon yang presisi agar sinkron dengan timezone Asia/Jakarta.

### 2. Jika Anda diberi waktu tambahan 2 jam, fitur apa yang akan Anda tambahkan?
Saya akan menambahkan fitur **Real-time Notifications** menggunakan Pusher/WebSockets sehingga user mendapatkan alert langsung saat ada task mendesak tanpa perlu refresh. Saya juga akan mengimplementasikan **Unit Testing** (Pest/PHPUnit) khusus untuk validasi logika *business hours* dan *keyword matching* guna memastikan sistem tidak regresi di masa depan, serta menambahkan fitur **Export Task** ke CSV/PDF.

### 3. Apa kelebihan struktur kode Anda dibanding copy paste dari AI?
Struktur kode saya memiliki **kontekstualitas yang mendalam**. Berbeda dengan kode generik dari AI, kode ini mengintegrasikan variabel personal secara organik ke dalam alur logika (bukan sekadar variabel acak), menerapkan kebijakan jam kerja lokal yang spesifik, dan memiliki pemisahan *concern* yang jelas antara *Form Validation* di frontend dengan *Strict Validation* di API. Setiap baris kode ditulis dengan pemahaman penuh terhadap instruksi unik soal, termasuk penanganan tanggal Indonesia yang konsisten di seluruh aplikasi.

---

## ⚙️ Cara Menjalankan
1. **Backend**:
   - `composer install`
   - `cp .env.example .env` (Konfigurasi database Anda)
   - `php artisan key:generate`
   - `php artisan migrate`
   - `php artisan serve`

2. **Frontend**:
   - `npm install`
   - `npm start`

3. **NodeJS CLI**:
   - `node reminder.js <token_anda>`
