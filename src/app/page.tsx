"use client";

import React, { useMemo, useState, useEffect } from "react";
import { format, parseISO } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

// Recharts
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  ResponsiveContainer,
  Legend,
} from "recharts";

// -----------------------------------------------------------------------------
// Mock data generator - in a real project you'd fetch this from your API
// -----------------------------------------------------------------------------
type Product = {
  id: string;
  name: string;
  group: string; // kategori
};
const PRODUCTS: Product[] = [
  { id: "p1", name: "Kopi Luwak", group: "Minuman" },
  { id: "p2", name: "Teh Hijau", group: "Minuman" },
  { id: "p3", name: "Laptop Retro", group: "Elektronik" },
  { id: "p4", name: "Keyboard Mekanik", group: "Elektronik" },
  { id: "p5", name: "Baju Kemeja", group: "Pakaian" },
  { id: "p6", name: "Jeans Premium", group: "Pakaian" },
  { id: "p7", name: "Sneakers", group: "Pakaian" },
  { id: "p8", name: "Speaker Bluetooth", group: "Elektronik" },
  { id: "p9", name: "Kopi Robusta", group: "Minuman" },
  { id: "p10", name: "Mug Keramik", group: "Aksesoris" },
  { id: "p11", name: "Headset Gaming", group: "Elektronik" },
  { id: "p12", name: "Syal Wol", group: "Aksesoris" },
];

// generate random sales records across 12 months for each product
type Sale = {
  productId: string; // relasi ke PRODUCTS
  date: string;      // YYYY-MM-DD
  qty: number;       // jumlah terjual
  revenue: number;   // qty * harga
};
function generateSalesData():Sale[] {
  const sales: Sale[] = [];
  const now = new Date();
  // spread across last 12 months
  for (let m = 0; m < 12; m++) {
    const dt = new Date(now.getFullYear(), now.getMonth() - (11 - m), 15);
    const month = dt.toISOString().slice(0, 7); // YYYY-MM
    PRODUCTS.forEach((p) => {
      // random qty and unit price by group
      const basePrice =
        p.group === "Elektronik" ? 800 : p.group === "Pakaian" ? 60 : p.group === "Minuman" ? 15 : 30;
      const qty = Math.floor(Math.random() * 80);
      const price = Math.round((basePrice + Math.random() * basePrice * 0.6) * 100) / 100;
      if (qty > 0) {
        sales.push({ productId: p.id, date: `${month}-15`, qty, revenue: Math.round(qty * price * 100) / 100 });
      }
    });
  }
  return sales;
}

// const MOCK_SALES = generateSalesData();



// -----------------------------------------------------------------------------
// Helpers: aggregate functions
// -----------------------------------------------------------------------------
function groupBy<T, K extends string | number>(
  array: T[],                 
  keyFn: (item: T) => K       
): Record<K, T[]> {
  return array.reduce((acc, item) => {
    const key = keyFn(item);
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {} as Record<K, T[]>);
}


function formatCurrency(v: number): string {
  return `Rp ${v.toLocaleString("id-ID", { maximumFractionDigits: 0 })}`;
}


// -----------------------------------------------------------------------------
// Dashboard component (default export)
// -----------------------------------------------------------------------------
export default function InventoryDashboard() {
  // default: last 3 months
  const defaultTo = new Date();
  const defaultFrom = new Date(defaultTo.getFullYear(), defaultTo.getMonth() - 2, 1);

  const [from, setFrom] = useState(defaultFrom.toISOString().slice(0, 10));
  const [to, setTo] = useState(defaultTo.toISOString().slice(0, 10));

  const [salesData, setSalesData] = useState<Sale[]>([]);

  useEffect(() => {
    setSalesData(generateSalesData());
  }, []);

  // filter sales based on date range
  const filteredSales = useMemo(() => {
    const f = new Date(from + "T00:00:00");
    const t = new Date(to + "T23:59:59");
    return salesData.filter((s) => {
      const d = new Date(s.date + "T00:00:00");
      return d >= f && d <= t;
    });
  }, [from, to, salesData]);

  // 1) Penjualan per bulan (group by YYYY-MM)
  const salesPerMonth = useMemo(() => {
    const grouped = groupBy(filteredSales, (s) => s.date.slice(0, 7));
    const entries = Object.keys(grouped)
      .sort()
      .map((month) => ({ month, revenue: grouped[month].reduce((a, b) => a + b.revenue, 0) }));
    // ensure contiguous months from from->to
    const f = new Date(from);
    const t = new Date(to);
    const months = [];
    const cur = new Date(f.getFullYear(), f.getMonth(), 1);
    while (cur <= t) {
      const key = cur.toISOString().slice(0, 7);
      const found = entries.find((e) => e.month === key);
      months.push({ month: key, revenue: found ? found.revenue : 0 });
      cur.setMonth(cur.getMonth() + 1);
    }
    return months;
  }, [filteredSales, from, to]);

  // 2) Penjualan per group barang
  const salesPerGroup = useMemo(() => {
    // join product group
    const enriched = filteredSales.map((s) => {
      const p = PRODUCTS.find((x) => x.id === s.productId);
      return { ...s, group: p ? p.group : "Unknown" };
    });
    const grouped = groupBy(enriched, (s) => s.group);
    return Object.keys(grouped).map((g) => ({ group: g, revenue: grouped[g].reduce((a, b) => a + b.revenue, 0) }));
  }, [filteredSales]);

  // 3) 10 produk terlaris berdasarkan nilai penjualan
  const topProducts = useMemo(() => {
    const grouped = groupBy(filteredSales, (s) => s.productId);
    const arr = Object.keys(grouped).map((pid) => {
      const p = PRODUCTS.find((x) => x.id === pid) || { name: pid, group: "-" };
      const revenue = grouped[pid].reduce((a, b) => a + b.revenue, 0);
      const qty = grouped[pid].reduce((a, b) => a + b.qty, 0);
      return { productId: pid, name: p.name, group: p.group, revenue, qty };
    });
    return arr.sort((a, b) => b.revenue - a.revenue).slice(0, 10);
  }, [filteredSales]);

  return (
    <div className="p-6 space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard Manajemen Inventory</h1>
          <p className="text-sm text-muted-foreground">Ringkasan penjualan dan produk — fokus frontend</p>
        </div>
        <div className="flex gap-3 items-center">
          <div className="flex items-center gap-2">
            <label className="text-sm">Dari</label>
            <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm">Sampai</label>
            <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
          <Button onClick={() => {
            setFrom(defaultFrom.toISOString().slice(0,10));
            setTo(defaultTo.toISOString().slice(0,10));
          }}>Reset</Button>
        </div>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>1. Penjualan per Bulan</CardTitle>
            </CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={salesPerMonth} margin={{ top: 10, right: 20, left: -20, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" tickFormatter={(m) => format(parseISO(m + "-01"), "MMM yyyy")} />
                  <YAxis />
                  <Tooltip
                    formatter={(value: string | number) => 
                      typeof value === "number" ? formatCurrency(value) : value
                    }
                    labelFormatter={(l: string) => 
                      format(parseISO(l + "-01"), "MMMM yyyy")
                    }
                  />
                  <Line type="monotone" dataKey="revenue" stroke="#6366F1" dot />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>2. Penjualan per Group Barang</CardTitle>
            </CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={salesPerGroup} margin={{ top: 10, right: 20, left: -20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="group" />
                  <YAxis />
                  <Tooltip
                    formatter={(value: string | number) => 
                      typeof value === "number" ? formatCurrency(value) : value
                    }
                    labelFormatter={(l: string) => 
                      format(parseISO(l + "-01"), "MMMM yyyy")
                    }
                  />
                  <Legend />
                  <Bar dataKey="revenue" name="Revenue" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </section>

        <aside className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>3. 10 Produk Terlaris (Value)</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>#</TableHead>
                    <TableHead>Produk</TableHead>
                    <TableHead>Group</TableHead>
                    <TableHead>Qty</TableHead>
                    <TableHead>Revenue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topProducts.map((p, idx) => (
                    <TableRow key={p.productId}>
                      <TableCell>{idx + 1}</TableCell>
                      <TableCell>{p.name}</TableCell>
                      <TableCell>{p.group}</TableCell>
                      <TableCell>{p.qty}</TableCell>
                      <TableCell>{formatCurrency(Math.round(p.revenue))}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Filter Aktif</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm space-y-1">
                <div>Dari: <strong>{from}</strong></div>
                <div>Sampai: <strong>{to}</strong></div>
                <div>Total Revenue: <strong>{formatCurrency(filteredSales.reduce((a,b)=>a+b.revenue,0))}</strong></div>
                <div>Jumlah Transaksi: <strong>{filteredSales.length}</strong></div>
              </div>
            </CardContent>
          </Card>
        </aside>
      </main>

      <footer className="text-xs text-muted-foreground">Tip: ubah tanggal untuk melihat perubahan data pada chart & tabel. Data saat ini adalah mock data di frontend.</footer>
    </div>
  );
}
