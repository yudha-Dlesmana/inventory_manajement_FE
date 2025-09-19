## Getting Started

# 📊 Inventory Management Dashboard

Dashboard manajemen inventory berbasis **Next.js 14 (App Router)** dengan **shadcn/ui** untuk komponen UI dan **Recharts** untuk visualisasi data.  
Project ini hanya menggunakan **mock data di frontend**, tanpa koneksi ke backend, sehingga cocok untuk demo frontend atau prototyping.

---

## 🚀 Fitur

- **Penjualan per bulan** (Line Chart)
- **Penjualan per group barang** (Bar Chart)
- **10 produk terlaris** berdasarkan nilai penjualan (Table)
- **Filter tanggal** untuk menampilkan data sesuai periode
- **Ringkasan filter aktif** (periode, total revenue, jumlah transaksi)
- **Mock data generator** di sisi frontend (tidak ada API/backend)

---

## 🛠️ Teknologi yang digunakan

- [Next.js 14 (App Router)](https://nextjs.org/)
- [React](https://react.dev/)
- [shadcn/ui](https://ui.shadcn.com/) – komponen UI berbasis Tailwind
- [Recharts](https://recharts.org/en-US/) – charting library
- [date-fns](https://date-fns.org/) – utilitas tanggal
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)

---

## 📂 Struktur Project

src/
├─ app/
│ └─ page.tsx # Dashboard utama
├─ components/ui/ # Komponen shadcn (Card, Button, Table, dll)
└─ lib/ # Helper functions (opsional)

---

## ▶️ Cara Menjalankan

**Clone repo & masuk ke folder**

```bash
 git clone https://github.com/yudha-Dlesmana/inventory_manajement_FE.git
 cd inventory_manajement_FE
```

**Jalankan aplikasi**

```bash
npm run dev
```
