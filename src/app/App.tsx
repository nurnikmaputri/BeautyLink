import { useState } from "react";
import {
  Search, Star, MapPin, Clock, MessageCircle,
  Calendar, Bell, Settings, LogOut, Home,
  BarChart2, DollarSign, Send, Phone, Plus, Edit, Trash2, Eye,
  Upload, Sparkles, CheckCircle, Camera, Briefcase, Check,
  ShoppingBag, User, Image as ImageIcon, AlertTriangle,
  ChevronLeft, History, Shield, CreditCard,
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

// ─── TYPES ───────────────────────────────────────────────────────────────────

type Page =
  | "landing" | "login" | "register"
  | "buyer-home" | "buyer-catalog" | "buyer-pro-profile" | "buyer-booking"
  | "buyer-payment"
  | "buyer-orders" | "buyer-order-detail" | "buyer-messages" | "buyer-account"
  | "seller-dashboard" | "seller-orders" | "seller-services" | "seller-portfolio"
  | "seller-analytics" | "seller-messages" | "seller-profile" | "seller-settings"
  | "seller-history";

type UserRole = "buyer" | "seller" | null;

const KOMISI = 0.1; // 10% platform fee
interface AppUser { name: string; email: string; role: UserRole; avatar: string; }

type OrderStatus = "menunggu" | "dikonfirmasi" | "dalam_proses" | "selesai" | "dibatalkan";

interface TimelineStep { step: string; time: string; done: boolean; }
interface BuyerOrder {
  id: string; sellerId: number; sellerName: string; sellerImg: string;
  service: string; date: string; time: string; address: string; price: number;
  status: OrderStatus; createdAt: string; notes: string; timeline: TimelineStep[];
}
interface SellerOrder {
  id: string; buyerName: string; buyerImg: string; service: string; date: string;
  time: string; address: string; price: number; status: OrderStatus; notes: string;
  phone: string; createdAt: string;
}
interface SellerService {
  id: number; name: string; price: number; duration: string;
  popular: boolean; active: boolean; bookings: number;
}

// ─── DATA ────────────────────────────────────────────────────────────────────

const IMG = (id: string, w = 600) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

// Beauty work portfolio (makeup/hair/nail in action)
const PORTFOLIO_IMGS = [
  "1636023730877-233b9237d4ec", // makeup artist applying makeup on client
  "1622336889416-8d790ad807d7", // close-up makeup brush application
  "1675034743339-0b0747047727", // woman getting hair done in salon
  "1562322140-8baeececf3df",   // woman with professional hair dryer
  "1571290274554-6a2eaa771e5f", // beautiful nail art manicure
  "1754951661104-2a13d50d4741", // abstract colorful nail art
];

// Hero collage: beauty services in action
const HERO_IMGS = [
  "1636023730877-233b9237d4ec", // MUA applying bridal makeup
  "1675034743339-0b0747047727", // hair salon styling
  "1571290274554-6a2eaa771e5f", // nail art close-up
  "1717269127187-c0517b1e15b4", // bridal result — elegant
];

const PROS = [
  { id: 1, name: "Dewi Rahayu",    cat: "Makeup Artist",   rating: 4.9, reviews: 247, price: 250, loc: "Surabaya, Jawa Timur",  img: "1616325629936-99a9013c29c6", verified: true,  exp: 8  },
  { id: 2, name: "Sari Kusuma",    cat: "Penata Rambut",   rating: 4.8, reviews: 183, price: 185, loc: "Malang, Jawa Timur",    img: "1580618672591-eb180b1a973f", verified: true,  exp: 6  },
  { id: 3, name: "Putri Wulandari",cat: "Nail Artist",     rating: 4.7, reviews: 156, price: 120, loc: "Sidoarjo, Jawa Timur", img: "1513097633097-329a3a64e0d4", verified: true,  exp: 5  },
  { id: 4, name: "Rina Pertiwi",   cat: "MUA Pernikahan",  rating: 5.0, reviews: 89,  price: 500, loc: "Gresik, Jawa Timur",   img: "1717269127187-c0517b1e15b4", verified: true,  exp: 10 },
  { id: 5, name: "Ayu Lestari",    cat: "Koloris Rambut",  rating: 4.6, reviews: 124, price: 300, loc: "Mojokerto, Jawa Timur",img: "1581065178047-8ee15951ede6", verified: false, exp: 4  },
  { id: 6, name: "Cinta Maharani", cat: "Makeup Artist",   rating: 4.9, reviews: 201, price: 200, loc: "Kediri, Jawa Timur",   img: "1600481176431-47ad2ab2745d", verified: true,  exp: 7  },
];

const PRO_SERVICES: Record<number, { name: string; price: number; duration: string }[]> = {
  1: [
    { name: "Makeup Pengantin", price: 500, duration: "3 jam" },
    { name: "Glam Malam", price: 300, duration: "1,5 jam" },
    { name: "Tampilan Natural", price: 200, duration: "1 jam" },
    { name: "Uji Coba Makeup", price: 250, duration: "1,5 jam" },
  ],
  2: [
    { name: "Blow & Styling", price: 185, duration: "1 jam" },
    { name: "Potong & Styling", price: 220, duration: "1,5 jam" },
    { name: "Sanggul Pengantin", price: 400, duration: "2 jam" },
  ],
  3: [
    { name: "Gel Manikur Premium", price: 150, duration: "1 jam" },
    { name: "Nail Art Custom", price: 200, duration: "1,5 jam" },
    { name: "Pedikur Spa", price: 180, duration: "1 jam" },
  ],
  4: [
    { name: "Paket Pengantin Lengkap", price: 500, duration: "4 jam" },
    { name: "Makeup Akad", price: 400, duration: "2,5 jam" },
  ],
  5: [
    { name: "Pewarnaan Penuh", price: 300, duration: "2 jam" },
    { name: "Highlight", price: 350, duration: "2,5 jam" },
  ],
  6: [
    { name: "Makeup Wisuda", price: 200, duration: "1 jam" },
    { name: "Glam Malam", price: 280, duration: "1,5 jam" },
  ],
};

const REVIEWS = [
  { name: "Amelia Putri",   rating: 5, text: "Hasilnya sempurna! Sangat profesional dan ramah. Pasti pesan lagi.",                                 date: "2 minggu lalu", img: "1621390842036-f01b53d9cbfd" },
  { name: "Rahma Sari",     rating: 5, text: "Makeup tahan lama seharian. Terima kasih sudah membuat hari spesial saya makin indah.",              date: "1 bulan lalu",  img: "1649450548888-210e2b6dafc0" },
  { name: "Dinda Kartika",  rating: 4, text: "Bagus banget, cuma agak telat dikit. Tapi hasilnya memuaskan kok.",                                  date: "1 bulan lalu",  img: "1758141247690-056fef0b4530" },
];

const INIT_BUYER_ORDERS: BuyerOrder[] = [
  { id: "ORD-001", sellerId: 1, sellerName: "Dewi Rahayu",    sellerImg: "1616325629936-99a9013c29c6", service: "Makeup Pengantin",   date: "15 Agustus 2025", time: "10:00", address: "Hotel Majapahit, Surabaya",  price: 500, status: "dikonfirmasi", createdAt: "5 Jun 2025",  notes: "Makeup natural tapi elegan untuk pernikahan adat Jawa", timeline: [{step:"Pesanan Dibuat",time:"5 Jun, 14:30",done:true},{step:"Menunggu Konfirmasi",time:"5 Jun, 14:30",done:true},{step:"Dikonfirmasi Penjual",time:"5 Jun, 16:45",done:true},{step:"Dalam Proses",time:"-",done:false},{step:"Selesai",time:"-",done:false}] },
  { id: "ORD-002", sellerId: 3, sellerName: "Putri Wulandari", sellerImg: "1513097633097-329a3a64e0d4", service: "Gel Manikur Premium", date: "28 Juli 2025",    time: "14:00", address: "Jl. Ahmad Yani, Sidoarjo",  price: 150, status: "menunggu",     createdAt: "10 Jun 2025", notes: "",                                                       timeline: [{step:"Pesanan Dibuat",time:"10 Jun, 09:15",done:true},{step:"Menunggu Konfirmasi",time:"10 Jun, 09:15",done:true},{step:"Dikonfirmasi Penjual",time:"-",done:false},{step:"Dalam Proses",time:"-",done:false},{step:"Selesai",time:"-",done:false}] },
  { id: "ORD-003", sellerId: 2, sellerName: "Sari Kusuma",    sellerImg: "1580618672591-eb180b1a973f", service: "Blow & Styling",      date: "10 Juli 2025",    time: "09:00", address: "Jl. Ijen, Malang",          price: 185, status: "selesai",       createdAt: "25 Mei 2025", notes: "",                                                       timeline: [{step:"Pesanan Dibuat",time:"25 Mei, 11:00",done:true},{step:"Menunggu Konfirmasi",time:"25 Mei, 11:00",done:true},{step:"Dikonfirmasi Penjual",time:"25 Mei, 13:30",done:true},{step:"Dalam Proses",time:"10 Jul, 09:00",done:true},{step:"Selesai",time:"10 Jul, 10:30",done:true}] },
];

const INIT_SELLER_ORDERS: SellerOrder[] = [
  { id: "ORD-S001", buyerName: "Amelia Putri",  buyerImg: "1621390842036-f01b53d9cbfd", service: "Makeup Pengantin",   date: "15 Agustus 2025", time: "10:00", address: "Hotel Majapahit, Surabaya", price: 500, status: "dikonfirmasi",  notes: "Makeup natural tapi elegan",          phone: "+62 812-3456-7890", createdAt: "5 Jun 2025"  },
  { id: "ORD-S002", buyerName: "Rahma Sari",    buyerImg: "1649450548888-210e2b6dafc0", service: "Glam Malam",         date: "20 Juni 2025",    time: "16:00", address: "Jl. Raya Darmo, Surabaya",   price: 300, status: "menunggu",       notes: "Untuk gala dinner perusahaan",        phone: "+62 857-1234-5678", createdAt: "8 Jun 2025"  },
  { id: "ORD-S003", buyerName: "Dinda Kartika", buyerImg: "1758141247690-056fef0b4530", service: "Uji Coba Makeup",    date: "25 Juni 2025",    time: "11:00", address: "Jl. Kertajaya, Surabaya",    price: 250, status: "menunggu",       notes: "",                                    phone: "+62 895-6789-0123", createdAt: "9 Jun 2025"  },
  { id: "ORD-S004", buyerName: "Cantika Putri", buyerImg: "1649450469406-ec72b57224c2", service: "Glam Malam",         date: "5 Juni 2025",     time: "14:00", address: "Grand City Mall, Surabaya",   price: 300, status: "selesai",       notes: "",                                    phone: "+62 812-9876-5432", createdAt: "20 Mei 2025" },
  { id: "ORD-S005", buyerName: "Sinta Dewi",    buyerImg: "1649450529618-a0c22191462d", service: "Makeup Pengantin",   date: "30 Juni 2025",    time: "08:00", address: "Hotel Shangri-La, Surabaya",  price: 500, status: "dalam_proses", notes: "Pengantin pertama pagi hari",          phone: "+62 878-0001-2345", createdAt: "15 Mei 2025" },
];

const INIT_SELLER_SERVICES: SellerService[] = [
  { id: 1, name: "Makeup Pengantin", price: 500, duration: "3 jam", popular: true, active: true, bookings: 45 },
  { id: 2, name: "Glam Malam", price: 300, duration: "1,5 jam", popular: true, active: true, bookings: 32 },
  { id: 3, name: "Tampilan Natural", price: 200, duration: "1 jam", popular: false, active: true, bookings: 28 },
  { id: 4, name: "Editorial / Pemotretan", price: 400, duration: "2 jam", popular: false, active: true, bookings: 15 },
  { id: 5, name: "Uji Coba Makeup", price: 250, duration: "1,5 jam", popular: false, active: true, bookings: 38 },
  { id: 6, name: "Makeup Wisuda", price: 220, duration: "1 jam", popular: false, active: false, bookings: 12 },
];

const REVENUE = [
  { month: "Jan", revenue: 2400, bookings: 18 },
  { month: "Feb", revenue: 3200, bookings: 24 },
  { month: "Mar", revenue: 2800, bookings: 21 },
  { month: "Apr", revenue: 4100, bookings: 31 },
  { month: "Mei", revenue: 3700, bookings: 28 },
  { month: "Jun", revenue: 5200, bookings: 39 },
  { month: "Jul", revenue: 4800, bookings: 36 },
];

const JATIM_CITIES = ["Surabaya", "Malang", "Sidoarjo", "Gresik", "Mojokerto", "Kediri", "Jember", "Banyuwangi", "Probolinggo", "Pasuruan"];
const CATEGORIES = ["Makeup Artist", "Penata Rambut", "Nail Artist", "MUA Pernikahan", "Lash Artist", "Estetisian"];

const STATUS_META: Record<OrderStatus, { label: string; cls: string }> = {
  menunggu: { label: "Menunggu", cls: "bg-amber-100 text-amber-700" },
  dikonfirmasi: { label: "Dikonfirmasi", cls: "bg-blue-100 text-blue-700" },
  dalam_proses: { label: "Dalam Proses", cls: "bg-purple-100 text-purple-700" },
  selesai: { label: "Selesai", cls: "bg-green-100 text-green-700" },
  dibatalkan: { label: "Dibatalkan", cls: "bg-red-100 text-red-700" },
};

const CHATS = [
  { id: 1, name: "Dewi Rahayu", img: "1494790108377-be9c29b29330", last: "Baik, sampai jumpa hari Sabtu ya!", time: "10:24", unread: 0, ref: "Makeup Pengantin · 15 Agt" },
  { id: 2, name: "Putri Wulandari", img: "1513097633097-329a3a64e0d4", last: "Apakah boleh request desain custom?", time: "09:11", unread: 2, ref: "Gel Manikur · 28 Jul" },
  { id: 3, name: "Sari Kusuma", img: "1580618672591-eb180b1a973f", last: "Terima kasih atas ulasannya", time: "Kemarin", unread: 0, ref: "Blow & Styling · 10 Jul" },
];

// ─── SMALL UI HELPERS ────────────────────────────────────────────────────────

function Avatar({ id, size = 40, className = "" }: { id: string; size?: number; className?: string }) {
  return (
    <img src={IMG(id, 200)} alt="" style={{ width: size, height: size }}
      className={`rounded-full object-cover ${className}`} />
  );
}

function StatusBadge({ status }: { status: OrderStatus }) {
  const m = STATUS_META[status];
  return <span className={`px-3 py-1 rounded-full text-xs font-medium ${m.cls}`}>{m.label}</span>;
}

function Logo({ light = false }: { light?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div className="w-9 h-9 rounded-xl bg-[#D8A7B1] flex items-center justify-center">
        <Sparkles size={18} className="text-white" />
      </div>
      <span className={`font-display text-xl ${light ? "text-white" : "text-[#2C2C2C]"}`}>BeautyLink</span>
    </div>
  );
}

function ProCard({ pro, onView, horizontal = false }: { pro: typeof PROS[number]; onView: () => void; horizontal?: boolean }) {
  return (
    <div className={`bg-white rounded-2xl overflow-hidden border border-[#F5E6DA] shadow-sm hover:shadow-md transition ${horizontal ? "w-64 flex-shrink-0" : ""}`}>
      <div className="relative">
        <img src={IMG(pro.img, 500)} alt={pro.name} className="w-full h-44 object-cover" />
        {pro.verified && (
          <span className="absolute top-3 left-3 bg-white/90 text-[#8C6A5D] text-xs px-2 py-1 rounded-full flex items-center gap-1">
            <CheckCircle size={12} /> Terverifikasi
          </span>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-center justify-between">
          <h3 className="font-medium text-[#2C2C2C]">{pro.name}</h3>
          <span className="flex items-center gap-1 text-sm"><Star size={14} className="fill-amber-400 text-amber-400" />{pro.rating}</span>
        </div>
        <p className="text-sm text-[#8C6A5D]">{pro.cat}</p>
        <p className="text-xs text-gray-500 flex items-center gap-1 mt-1"><MapPin size={12} />{pro.loc}</p>
        <div className="flex items-center justify-between mt-3">
          <span className="font-display text-lg text-[#2C2C2C]">Rp {pro.price}rb</span>
          <button onClick={onView} className="text-sm bg-[#D8A7B1] text-white px-3 py-1.5 rounded-lg hover:opacity-90">Lihat Profil</button>
        </div>
      </div>
    </div>
  );
}

// ─── LANDING ─────────────────────────────────────────────────────────────────

const CAT_ICONS: Record<string, string> = {
  "Makeup Artist": "💄", "Penata Rambut": "✂️", "Nail Artist": "💅",
  "MUA Pernikahan": "👰", "Estetisian": "🌿", "Koloris Rambut": "🎨",
};

function Landing({ go }: { go: (p: Page) => void }) {
  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      {/* Sticky Navbar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-sm flex items-center justify-between px-6 md:px-12 py-4 border-b border-[#F5E6DA]">
        <Logo />
        <div className="flex items-center gap-3">
          <button onClick={() => go("login")} className="text-[#2C2C2C] text-sm font-medium px-4 py-2 hover:text-[#D8A7B1] transition-colors">Masuk</button>
          <button onClick={() => go("register")} className="bg-[#D8A7B1] text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-[#C99AA4] transition-colors shadow-sm">Daftar Gratis</button>
        </div>
      </header>

      {/* Hero — full-width dengan background gambar */}
      <section className="relative min-h-[92vh] flex items-center overflow-hidden">
        {/* Background image */}
        <img
          src={IMG("1636023730877-233b9237d4ec", 1600)}
          alt="Makeup artist profesional sedang bekerja"
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* Gradient overlay: gelap di kiri, transparan di kanan */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#2C2C2C]/90 via-[#2C2C2C]/60 to-[#2C2C2C]/20" />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-12 grid md:grid-cols-2 gap-10 items-center py-16">
          {/* Teks kiri */}
          <div>
            <span className="inline-flex items-center gap-2 bg-[#D8A7B1]/20 border border-[#D8A7B1]/40 text-[#F5E6DA] text-xs font-semibold px-4 py-1.5 rounded-full mb-6">
              <Sparkles size={13} className="text-[#D8A7B1]" />
              Marketplace Kecantikan #1 Jawa Timur
            </span>
            <h1 className="font-display text-4xl md:text-6xl lg:text-7xl text-white leading-tight mb-6">
              Temukan
              <span className="block text-[#D8A7B1]">Profesional</span>
              Kecantikan Terbaik
            </h1>
            <p className="text-white/75 text-lg leading-relaxed mb-8 max-w-md">
              Pesan makeup artist, penata rambut, nail artist, dan lainnya.
              Profesional terverifikasi se-Jawa Timur — langsung di rumah Anda.
            </p>
            <div className="flex flex-wrap gap-3 mb-10">
              <button
                onClick={() => go("register")}
                className="bg-[#D8A7B1] hover:bg-[#C99AA4] text-white font-bold px-8 py-4 rounded-2xl transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
              >
                Mulai Sekarang →
              </button>
              <button
                onClick={() => go("login")}
                className="bg-white/10 hover:bg-white/20 border border-white/30 text-white font-semibold px-8 py-4 rounded-2xl transition-all backdrop-blur-sm"
              >
                Masuk
              </button>
            </div>
            {/* Stats bar */}
            <div className="flex gap-6 flex-wrap">
              {[["2.500+","Profesional Aktif"],["50.000+","Pemesanan"],["4.9 ★","Rating Rata-rata"]].map(([v,l]) => (
                <div key={l}>
                  <p className="font-display text-2xl font-bold text-white">{v}</p>
                  <p className="text-white/60 text-xs">{l}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Grid foto layanan kanan */}
          <div className="hidden md:grid grid-cols-2 gap-3">
            {HERO_IMGS.map((id, i) => (
              <div
                key={id}
                className={`relative overflow-hidden rounded-2xl shadow-xl ${i === 1 ? "mt-6" : i === 3 ? "-mt-6" : ""}`}
              >
                <img
                  src={IMG(id, 500)}
                  alt="Layanan kecantikan profesional"
                  className="w-full h-48 object-cover hover:scale-105 transition-transform duration-500"
                />
                {/* Label overlay pada gambar pertama */}
                {i === 0 && (
                  <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm rounded-xl px-3 py-1.5 flex items-center gap-2">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                    <span className="text-xs font-semibold text-[#2C2C2C]">Makeup Artist</span>
                  </div>
                )}
                {i === 2 && (
                  <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm rounded-xl px-3 py-1.5 flex items-center gap-2">
                    <span className="text-xs font-bold text-[#D8A7B1]">★ 4.9</span>
                    <span className="text-xs text-gray-600">247 ulasan</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Profesional Pilihan */}
      <section className="py-16 px-6 md:px-12 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-[#8C6A5D] text-xs font-semibold tracking-widest uppercase mb-2">Terverifikasi & Terpercaya</p>
              <h2 className="font-display text-3xl text-[#2C2C2C]">Profesional Pilihan</h2>
            </div>
            <button onClick={() => go("register")} className="text-sm text-[#D8A7B1] hover:underline hidden md:block">Lihat semua →</button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {PROS.map((pro) => (
              <button
                key={pro.id}
                onClick={() => go("register")}
                className="group text-left bg-white rounded-2xl overflow-hidden border border-[#F5E6DA] hover:border-[#D8A7B1] hover:shadow-lg transition-all"
              >
                <div className="overflow-hidden">
                  <img
                    src={IMG(pro.img, 300)}
                    alt={pro.name}
                    className="w-full h-36 object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-3">
                  <p className="font-semibold text-xs text-[#2C2C2C] truncate">{pro.name}</p>
                  <p className="text-[10px] text-[#8C6A5D] truncate">{pro.cat}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <span className="text-[10px] text-amber-500">★</span>
                    <span className="text-[10px] font-medium text-[#2C2C2C]">{pro.rating}</span>
                    <span className="text-[10px] text-gray-400">· Rp {pro.price}rb</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Portofolio Nyata */}
      <section className="py-16 px-6 md:px-12 bg-[#F5E6DA]/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10">
            <p className="text-[#8C6A5D] text-xs font-semibold tracking-widest uppercase mb-2">Hasil Nyata</p>
            <h2 className="font-display text-3xl text-[#2C2C2C]">Portofolio Profesional Kami</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {PORTFOLIO_IMGS.map((id, i) => (
              <div key={id} className={`relative overflow-hidden rounded-2xl group cursor-pointer ${i === 0 ? "md:col-span-2 md:row-span-1" : ""}`}>
                <img
                  src={IMG(id, 700)}
                  alt="Portofolio kecantikan profesional"
                  className={`w-full object-cover group-hover:scale-105 transition-transform duration-500 ${i === 0 ? "h-64" : "h-48"}`}
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Layanan Populer */}
      <section className="py-16 px-6 md:px-12 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="font-display text-3xl text-[#2C2C2C] text-center mb-10">Layanan Populer</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => go("register")}
                className="bg-[#F5E6DA]/50 hover:bg-[#F5E6DA] border border-[#F5E6DA] rounded-2xl p-6 text-center hover:shadow-md transition-all group"
              >
                <span className="text-3xl block mb-3">{CAT_ICONS[c] || "✨"}</span>
                <p className="font-semibold text-[#2C2C2C] group-hover:text-[#8C6A5D] transition-colors">{c}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Bottom */}
      <section className="py-20 px-6 md:px-12 bg-[#2C2C2C] text-white text-center">
        <p className="text-[#D8A7B1] text-xs font-semibold tracking-widest uppercase mb-3">Bergabung Sekarang</p>
        <h2 className="font-display text-4xl mb-4">Siap Tampil Memukau?</h2>
        <p className="text-white/60 mb-8 max-w-md mx-auto">Daftarkan diri Anda dan temukan profesional kecantikan terbaik se-Jawa Timur.</p>
        <button onClick={() => go("register")} className="bg-[#D8A7B1] hover:bg-[#C99AA4] text-white font-bold px-10 py-4 rounded-2xl transition-colors shadow-lg">
          Daftar Gratis Sekarang
        </button>
      </section>

      <footer className="py-8 text-center text-gray-500 text-sm border-t border-gray-100">
        © 2025 BeautyLink · Jawa Timur, Indonesia
      </footer>
    </div>
  );
}

// ─── LOGIN ───────────────────────────────────────────────────────────────────

function Login({ go, onLogin }: { go: (p: Page) => void; onLogin: (r: UserRole, u: AppUser) => void }) {
  const [tab, setTab] = useState<"buyer" | "seller">("buyer");
  const isBuyer = tab === "buyer";
  const accent = isBuyer ? "#D8A7B1" : "#8C6A5D";

  const doLogin = () => {
    if (isBuyer) {
      onLogin("buyer", { name: "Amelia Putri", email: "amelia@mail.com", role: "buyer", avatar: "1621390842036-f01b53d9cbfd" });
      go("buyer-home");
    } else {
      onLogin("seller", { name: "Dewi Rahayu", email: "dewi@mail.com", role: "seller", avatar: "1616325629936-99a9013c29c6" });
      go("seller-dashboard");
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden md:flex flex-1 flex-col justify-center p-12 transition-colors"
        style={{ background: isBuyer ? "#F5E6DA" : "#2C2C2C" }}>
        <Logo light={!isBuyer} />
        <h2 className={`font-display text-4xl mt-8 ${isBuyer ? "text-[#2C2C2C]" : "text-white"}`}>
          {isBuyer ? "Cantik dimulai di sini." : "Kembangkan bisnis kecantikan Anda."}
        </h2>
        <p className={`mt-4 ${isBuyer ? "text-[#8C6A5D]" : "text-gray-300"}`}>
          {isBuyer ? "Temukan dan pesan profesional kecantikan terbaik se-Jawa Timur." : "Kelola pesanan, layanan, dan klien Anda dalam satu dashboard."}
        </p>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="md:hidden mb-8"><Logo /></div>
          <BackBtn onClick={() => go("landing")} label="Kembali ke Beranda" />
          <div className="flex bg-[#F5E6DA] rounded-xl p-1 mb-8">
            <button onClick={() => setTab("buyer")} className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition ${isBuyer ? "bg-[#D8A7B1] text-white" : "text-[#8C6A5D]"}`}>Masuk sebagai Pembeli</button>
            <button onClick={() => setTab("seller")} className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition ${!isBuyer ? "bg-[#2C2C2C] text-white" : "text-[#8C6A5D]"}`}>Masuk sebagai Penjual</button>
          </div>
          <h1 className="font-display text-2xl text-[#2C2C2C] mb-6">{isBuyer ? "Selamat datang kembali" : "Masuk ke dashboard"}</h1>
          <label className="block text-sm text-gray-600 mb-1">Email</label>
          <input className="w-full border border-gray-200 rounded-xl px-4 py-3 mb-4" placeholder="email@anda.com" defaultValue={isBuyer ? "amelia@mail.com" : "dewi@mail.com"} />
          <label className="block text-sm text-gray-600 mb-1">Kata Sandi</label>
          <input type="password" className="w-full border border-gray-200 rounded-xl px-4 py-3 mb-6" placeholder="********" defaultValue="demo123" />
          <button onClick={doLogin} className="w-full text-white py-3 rounded-xl hover:opacity-90" style={{ background: accent }}>
            Masuk sebagai {isBuyer ? "Pembeli" : "Penjual"}
          </button>
          <button onClick={doLogin} className="w-full mt-3 border py-3 rounded-xl text-sm" style={{ borderColor: accent, color: accent }}>
            Demo Login ({isBuyer ? "Pembeli" : "Penjual"})
          </button>
          <p className="text-center text-sm text-gray-500 mt-6">
            Belum punya akun? <button onClick={() => go("register")} className="text-[#8C6A5D] font-medium">Daftar</button>
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── REGISTER ────────────────────────────────────────────────────────────────

function Register({ go }: { go: (p: Page) => void }) {
  const [tab, setTab] = useState<"buyer" | "seller">("buyer");
  const isBuyer = tab === "buyer";
  return (
    <div className="min-h-screen bg-[#F5E6DA] flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-sm">
        <div className="flex justify-center mb-4"><Logo /></div>
        <BackBtn onClick={() => go("login")} label="Kembali ke Halaman Masuk" />
        <div className="flex bg-[#F5E6DA] rounded-xl p-1 mb-6">
          <button onClick={() => setTab("buyer")} className={`flex-1 py-2.5 rounded-lg text-sm font-medium ${isBuyer ? "bg-[#D8A7B1] text-white" : "text-[#8C6A5D]"}`}>Daftar sebagai Pembeli</button>
          <button onClick={() => setTab("seller")} className={`flex-1 py-2.5 rounded-lg text-sm font-medium ${!isBuyer ? "bg-[#2C2C2C] text-white" : "text-[#8C6A5D]"}`}>Daftar sebagai Penjual</button>
        </div>
        <div className="space-y-3">
          <input className="w-full border border-gray-200 rounded-xl px-4 py-3" placeholder="Nama Lengkap" />
          <input className="w-full border border-gray-200 rounded-xl px-4 py-3" placeholder="Email" />
          <input className="w-full border border-gray-200 rounded-xl px-4 py-3" placeholder="No. Telp" />
          <input type="password" className="w-full border border-gray-200 rounded-xl px-4 py-3" placeholder="Kata Sandi" />
          {!isBuyer && (
            <select className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-600">
              <option>Pilih Keahlian</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          )}
        </div>
        <button onClick={() => go("login")} className={`w-full mt-6 text-white py-3 rounded-xl hover:opacity-90 ${isBuyer ? "bg-[#D8A7B1]" : "bg-[#2C2C2C]"}`}>
          Daftar
        </button>
        <p className="text-center text-sm text-gray-500 mt-5">
          Sudah punya akun? <button onClick={() => go("login")} className="text-[#8C6A5D] font-medium">Masuk</button>
        </p>
      </div>
    </div>
  );
}

// ─── BUYER LAYOUT ────────────────────────────────────────────────────────────

function BuyerLayout({ page, go, user, logout, children }: { page: Page; go: (p: Page) => void; user: AppUser | null; logout: () => void; children: React.ReactNode }) {
  const tabs: { key: Page; label: string; icon: typeof Home }[] = [
    { key: "buyer-home", label: "Beranda", icon: Home },
    { key: "buyer-catalog", label: "Katalog", icon: Search },
    { key: "buyer-orders", label: "Pesanan", icon: ShoppingBag },
    { key: "buyer-messages", label: "Pesan", icon: MessageCircle },
    { key: "buyer-account", label: "Akun", icon: User },
  ];
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-30 bg-white border-b border-[#F5E6DA]">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex items-center gap-4">
          <button onClick={() => go("buyer-home")}><Logo /></button>
          <div className="flex-1 max-w-xl hidden sm:flex items-center bg-gray-100 rounded-xl px-4 py-2">
            <Search size={18} className="text-gray-400" />
            <input className="bg-transparent flex-1 px-3 outline-none text-sm" placeholder="Cari makeup artist, penata rambut..." />
          </div>
          <button className="relative p-2"><Bell size={20} className="text-[#2C2C2C]" /><span className="absolute top-1 right-1 w-2 h-2 bg-[#D8A7B1] rounded-full" /></button>
          <button onClick={() => go("buyer-account")}><Avatar id={user?.avatar || PROS[0].img} size={36} className="ring-2 ring-[#D8A7B1]" /></button>
        </div>
        <div className="max-w-7xl mx-auto px-2 md:px-6 flex gap-1 overflow-x-auto">
          {tabs.map((t) => {
            const active = page === t.key || (t.key === "buyer-orders" && page === "buyer-order-detail");
            return (
              <button key={t.key} onClick={() => go(t.key)} className={`flex items-center gap-1.5 px-4 py-3 text-sm border-b-2 whitespace-nowrap transition ${active ? "border-[#D8A7B1] text-[#8C6A5D] font-medium" : "border-transparent text-gray-500"}`}>
                <t.icon size={16} />{t.label}
              </button>
            );
          })}
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-6">{children}</main>
    </div>
  );
}

// ─── BUYER HOME ──────────────────────────────────────────────────────────────

function BuyerHome({ go, viewPro }: { go: (p: Page) => void; viewPro: (id: number) => void }) {
  return (
    <div className="space-y-10">
      <div className="bg-gradient-to-r from-[#D8A7B1] to-[#8C6A5D] rounded-3xl p-8 text-white">
        <h1 className="font-display text-3xl">Halo, mau tampil cantik untuk acara apa?</h1>
        <div className="flex items-center bg-white rounded-xl px-4 py-3 mt-6 max-w-2xl">
          <Search size={20} className="text-gray-400" />
          <input className="flex-1 px-3 outline-none text-[#2C2C2C]" placeholder="Cari layanan, profesional, atau kota..." />
          <button onClick={() => go("buyer-catalog")} className="bg-[#D8A7B1] text-white px-4 py-1.5 rounded-lg text-sm">Cari</button>
        </div>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2">
        {CATEGORIES.map((c) => (
          <button key={c} onClick={() => go("buyer-catalog")} className="whitespace-nowrap bg-white border border-[#F5E6DA] text-[#8C6A5D] px-4 py-2 rounded-full text-sm hover:bg-[#F5E6DA]">{c}</button>
        ))}
      </div>

      <div className="bg-[#F5E6DA] rounded-3xl p-6 flex items-center justify-between">
        <div>
          <span className="text-xs bg-[#D8A7B1] text-white px-2 py-1 rounded-full">PROMO</span>
          <h2 className="font-display text-2xl text-[#2C2C2C] mt-3">Diskon 20% Pemesanan Pertama</h2>
          <p className="text-[#8C6A5D] text-sm mt-1">Gunakan kode BEAUTY20 saat checkout. Berlaku untuk semua layanan.</p>
          <button onClick={() => go("buyer-catalog")} className="mt-4 bg-[#D8A7B1] text-white px-5 py-2 rounded-xl text-sm">Pesan Sekarang</button>
        </div>
        <Sparkles size={80} className="text-[#D8A7B1] hidden md:block" />
      </div>

      <div>
        <h2 className="font-display text-2xl text-[#2C2C2C] mb-4">Profesional Terpopuler</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {PROS.slice(0, 4).map((p) => <ProCard key={p.id} pro={p} onView={() => viewPro(p.id)} />)}
        </div>
      </div>

      <div>
        <h2 className="font-display text-2xl text-[#2C2C2C] mb-4">Baru di Area Anda</h2>
        <div className="flex gap-5 overflow-x-auto pb-3">
          {PROS.map((p) => <ProCard key={p.id} pro={p} onView={() => viewPro(p.id)} horizontal />)}
        </div>
      </div>
    </div>
  );
}

// ─── BUYER CATALOG ───────────────────────────────────────────────────────────

function BuyerCatalog({ viewPro, go }: { viewPro: (id: number) => void; go: (p: Page) => void }) {
  const [cat, setCat] = useState("");
  const [city, setCity] = useState("");
  const [minRating, setMinRating] = useState(0);
  const [maxPrice, setMaxPrice] = useState(600);
  const [sort, setSort] = useState("rating");
  const [q, setQ] = useState("");

  let list = PROS.filter((p) =>
    (!cat || p.cat === cat) &&
    (!city || p.loc.startsWith(city)) &&
    p.rating >= minRating &&
    p.price <= maxPrice &&
    (!q || p.name.toLowerCase().includes(q.toLowerCase()))
  );
  if (sort === "rating") list = [...list].sort((a, b) => b.rating - a.rating);
  if (sort === "price-low") list = [...list].sort((a, b) => a.price - b.price);
  if (sort === "price-high") list = [...list].sort((a, b) => b.price - a.price);

  return (
    <div>
      <BackBtn onClick={() => go("buyer-home")} label="Kembali ke Beranda" />
    <div className="grid md:grid-cols-[260px_1fr] gap-6">
      <aside className="space-y-5 bg-white rounded-2xl p-5 border border-[#F5E6DA] h-fit">
        <div>
          <label className="text-sm font-medium text-[#2C2C2C]">Kategori</label>
          <select value={cat} onChange={(e) => setCat(e.target.value)} className="w-full mt-2 border border-gray-200 rounded-lg px-3 py-2 text-sm">
            <option value="">Semua</option>
            {[...new Set(PROS.map((p) => p.cat))].map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="text-sm font-medium text-[#2C2C2C]">Kota (Jawa Timur)</label>
          <select value={city} onChange={(e) => setCity(e.target.value)} className="w-full mt-2 border border-gray-200 rounded-lg px-3 py-2 text-sm">
            <option value="">Semua</option>
            {JATIM_CITIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="text-sm font-medium text-[#2C2C2C]">Harga maks: Rp {maxPrice}rb</label>
          <input type="range" min={100} max={600} step={50} value={maxPrice} onChange={(e) => setMaxPrice(+e.target.value)} className="w-full mt-2 accent-[#D8A7B1]" />
        </div>
        <div>
          <label className="text-sm font-medium text-[#2C2C2C]">Rating minimum</label>
          <div className="flex gap-2 mt-2">
            {[0, 4, 4.5, 4.8].map((r) => (
              <button key={r} onClick={() => setMinRating(r)} className={`px-3 py-1 rounded-lg text-sm ${minRating === r ? "bg-[#D8A7B1] text-white" : "bg-gray-100 text-gray-600"}`}>{r === 0 ? "Semua" : `${r}+`}</button>
            ))}
          </div>
        </div>
      </aside>

      <div>
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="flex-1 flex items-center bg-white border border-[#F5E6DA] rounded-xl px-4 py-2.5">
            <Search size={18} className="text-gray-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} className="flex-1 px-3 outline-none text-sm" placeholder="Cari nama profesional..." />
          </div>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="border border-[#F5E6DA] rounded-xl px-4 py-2.5 text-sm">
            <option value="rating">Rating Tertinggi</option>
            <option value="price-low">Harga Terendah</option>
            <option value="price-high">Harga Tertinggi</option>
          </select>
        </div>
        <p className="text-sm text-gray-500 mb-4">{list.length} profesional ditemukan</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {list.map((p) => <ProCard key={p.id} pro={p} onView={() => viewPro(p.id)} />)}
        </div>
        {list.length === 0 && <p className="text-center text-gray-400 py-16">Tidak ada hasil. Coba ubah filter.</p>}
      </div>
    </div>
    </div>
  );
}

// ─── BUYER PRO PROFILE ───────────────────────────────────────────────────────

function BuyerProProfile({ proId, go }: { proId: number; go: (p: Page) => void }) {
  const pro = PROS.find((p) => p.id === proId) || PROS[0];
  const services = PRO_SERVICES[pro.id] || [];
  const [tab, setTab] = useState<"porto" | "layanan" | "ulasan">("porto");

  return (
    <div className="pb-24">
      <BackBtn onClick={() => go("buyer-catalog")} label="Kembali ke Katalog" />
      <div className="bg-white rounded-3xl overflow-hidden border border-[#F5E6DA]">
        <div className="h-40 bg-gradient-to-r from-[#D8A7B1] to-[#8C6A5D]" />
        <div className="px-6 pb-6 -mt-12">
          <img src={IMG(pro.img, 300)} alt={pro.name} className="w-24 h-24 rounded-2xl object-cover border-4 border-white" />
          <div className="flex flex-wrap items-start justify-between mt-3">
            <div>
              <h1 className="font-display text-2xl text-[#2C2C2C] flex items-center gap-2">{pro.name}{pro.verified && <CheckCircle size={18} className="text-[#D8A7B1]" />}</h1>
              <p className="text-[#8C6A5D]">{pro.cat}</p>
              <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-600">
                <span className="flex items-center gap-1"><Star size={14} className="fill-amber-400 text-amber-400" />{pro.rating} ({pro.reviews} ulasan)</span>
                <span className="flex items-center gap-1"><MapPin size={14} />{pro.loc}</span>
                <span className="flex items-center gap-1"><Briefcase size={14} />{pro.exp} tahun pengalaman</span>
              </div>
            </div>
            <span className="font-display text-2xl text-[#2C2C2C]">Mulai Rp {pro.price}rb</span>
          </div>
        </div>
      </div>

      <div className="flex gap-1 mt-6 border-b border-[#F5E6DA]">
        {([["porto", "Portofolio"], ["layanan", "Layanan"], ["ulasan", "Ulasan"]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={`px-5 py-3 text-sm border-b-2 ${tab === k ? "border-[#D8A7B1] text-[#8C6A5D] font-medium" : "border-transparent text-gray-500"}`}>{l}</button>
        ))}
      </div>

      <div className="mt-6">
        {tab === "porto" && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {PORTFOLIO_IMGS.map((id) => <img key={id} src={IMG(id, 400)} alt="" className="rounded-2xl object-cover w-full h-48" />)}
          </div>
        )}
        {tab === "layanan" && (
          <div className="space-y-3">
            {services.map((s) => (
              <div key={s.name} className="group bg-white rounded-2xl border border-[#F5E6DA] p-4 flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-[#2C2C2C]">{s.name}</h3>
                  <p className="text-sm text-gray-500 flex items-center gap-1 mt-1"><Clock size={13} />{s.duration}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-display text-lg text-[#2C2C2C]">Rp {s.price}rb</span>
                  <button onClick={() => go("buyer-booking")} className="bg-[#D8A7B1] text-white px-4 py-2 rounded-lg text-sm opacity-0 group-hover:opacity-100 transition">Pesan</button>
                </div>
              </div>
            ))}
          </div>
        )}
        {tab === "ulasan" && (
          <div className="grid md:grid-cols-[280px_1fr] gap-6">
            <div className="bg-white rounded-2xl border border-[#F5E6DA] p-5 h-fit">
              <p className="font-display text-4xl text-[#2C2C2C]">{pro.rating}</p>
              <div className="flex gap-0.5 my-2">{[1,2,3,4,5].map((i) => <Star key={i} size={16} className="fill-amber-400 text-amber-400" />)}</div>
              <p className="text-sm text-gray-500 mb-4">{pro.reviews} ulasan</p>
              {[5,4,3,2,1].map((s) => (
                <div key={s} className="flex items-center gap-2 mb-1.5">
                  <span className="text-xs w-3">{s}</span>
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-[#D8A7B1]" style={{ width: `${s === 5 ? 78 : s === 4 ? 16 : 3}%` }} /></div>
                </div>
              ))}
            </div>
            <div className="space-y-3">
              {REVIEWS.map((r, i) => (
                <div key={i} className="bg-white rounded-2xl border border-[#F5E6DA] p-4">
                  <div className="flex items-center gap-3">
                    <Avatar id={r.img} size={40} />
                    <div>
                      <p className="font-medium text-[#2C2C2C]">{r.name}</p>
                      <div className="flex gap-0.5">{Array.from({length: r.rating}).map((_, j) => <Star key={j} size={12} className="fill-amber-400 text-amber-400" />)}</div>
                    </div>
                    <span className="ml-auto text-xs text-gray-400">{r.date}</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-3">{r.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#F5E6DA] p-4 z-40">
        <div className="max-w-7xl mx-auto flex gap-3">
          <button onClick={() => go("buyer-messages")} className="flex items-center gap-2 border border-[#D8A7B1] text-[#8C6A5D] px-6 py-3 rounded-xl"><MessageCircle size={18} />Chat</button>
          <button onClick={() => go("buyer-booking")} className="flex-1 bg-[#D8A7B1] text-white py-3 rounded-xl font-medium hover:opacity-90">Pesan Sekarang</button>
        </div>
      </div>
    </div>
  );
}

// ─── BUYER BOOKING ───────────────────────────────────────────────────────────

function BuyerBooking({ proId, go, addOrder, goPayment }: { proId: number; go: (p: Page) => void; addOrder: (o: BuyerOrder) => void; goPayment: (id: string) => void }) {
  const pro = PROS.find((p) => p.id === proId) || PROS[0];
  const services = PRO_SERVICES[pro.id] || [];
  const [svc, setSvc] = useState(services[0]?.name || "");
  const [day, setDay] = useState(0);
  const [time, setTime] = useState("");
  const [addr, setAddr] = useState("");
  const [note, setNote] = useState("");

  const selected = services.find((s) => s.name === svc) || services[0];
  const days = Array.from({ length: 28 }, (_, i) => i + 1);
  const slots = ["08:00", "09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00"];

  const confirm = () => {
    const id = "ORD-" + Math.floor(100 + Math.random() * 900);
    addOrder({
      id, sellerId: pro.id, sellerName: pro.name, sellerImg: pro.img,
      service: svc, date: `${day || 1} Juli 2025`, time: time || "10:00",
      address: addr || pro.loc, price: selected?.price || pro.price,
      status: "menunggu", createdAt: "Hari ini", notes: note,
      timeline: [
        { step: "Pesanan Dibuat", time: "Hari ini", done: true },
        { step: "Menunggu Konfirmasi", time: "Hari ini", done: true },
        { step: "Dikonfirmasi Penjual", time: "-", done: false },
        { step: "Dalam Proses", time: "-", done: false },
        { step: "Selesai", time: "-", done: false },
      ],
    });
    goPayment(id);
  };

  return (
    <div>
      <BackBtn onClick={() => go("buyer-pro-profile")} label="Kembali ke Profil" />
    <div className="grid md:grid-cols-[1fr_320px] gap-6">
      <div className="space-y-6">
        <h1 className="font-display text-2xl text-[#2C2C2C]">Buat Pemesanan</h1>

        <div className="bg-white rounded-2xl border border-[#F5E6DA] p-5">
          <h2 className="font-medium text-[#2C2C2C] mb-3">1. Pilih Layanan</h2>
          <div className="space-y-2">
            {services.map((s) => (
              <button key={s.name} onClick={() => setSvc(s.name)} className={`w-full text-left p-3 rounded-xl border flex items-center justify-between ${svc === s.name ? "border-[#D8A7B1] bg-[#F5E6DA]" : "border-gray-200"}`}>
                <span><span className="font-medium text-[#2C2C2C]">{s.name}</span><span className="text-xs text-gray-500 ml-2">{s.duration}</span></span>
                <span className="text-[#8C6A5D]">Rp {s.price}rb</span>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#F5E6DA] p-5">
          <h2 className="font-medium text-[#2C2C2C] mb-3">2. Pilih Tanggal — Juli 2025</h2>
          <div className="grid grid-cols-7 gap-1.5">
            {["S","S","R","K","J","S","M"].map((d, i) => <div key={i} className="text-center text-xs text-gray-400 py-1">{d}</div>)}
            {days.map((d) => (
              <button key={d} onClick={() => setDay(d)} className={`aspect-square rounded-lg text-sm ${day === d ? "bg-[#D8A7B1] text-white" : "hover:bg-[#F5E6DA] text-[#2C2C2C]"}`}>{d}</button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#F5E6DA] p-5">
          <h2 className="font-medium text-[#2C2C2C] mb-3">3. Pilih Waktu</h2>
          <div className="flex flex-wrap gap-2">
            {slots.map((s) => (
              <button key={s} onClick={() => setTime(s)} className={`px-4 py-2 rounded-lg text-sm border ${time === s ? "border-[#D8A7B1] bg-[#D8A7B1] text-white" : "border-gray-200 text-[#2C2C2C]"}`}>{s}</button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#F5E6DA] p-5">
          <h2 className="font-medium text-[#2C2C2C] mb-3">4. Detail Tambahan</h2>
          <input value={addr} onChange={(e) => setAddr(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-3 mb-3" placeholder="Alamat (mis. Jl. Tunjungan, Surabaya)" />
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} className="w-full border border-gray-200 rounded-xl px-4 py-3" placeholder="Catatan untuk profesional..." />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#F5E6DA] p-5 h-fit md:sticky md:top-28">
        <h2 className="font-display text-lg text-[#2C2C2C] mb-4">Ringkasan Pemesanan</h2>
        <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
          <Avatar id={pro.img} size={48} />
          <div><p className="font-medium text-[#2C2C2C]">{pro.name}</p><p className="text-xs text-[#8C6A5D]">{pro.cat}</p></div>
        </div>
        <div className="space-y-2 py-4 text-sm">
          <div className="flex justify-between"><span className="text-gray-500">Layanan</span><span className="text-[#2C2C2C]">{svc}</span></div>
          <div className="flex justify-between"><span className="text-gray-500">Tanggal</span><span className="text-[#2C2C2C]">{day || "-"} Jul</span></div>
          <div className="flex justify-between"><span className="text-gray-500">Waktu</span><span className="text-[#2C2C2C]">{time || "-"}</span></div>
        </div>
        <div className="flex justify-between py-4 border-t border-gray-100">
          <span className="font-medium text-[#2C2C2C]">Total</span>
          <span className="font-display text-xl text-[#2C2C2C]">Rp {selected?.price || pro.price}rb</span>
        </div>
        <button onClick={confirm} className="w-full bg-[#D8A7B1] text-white py-3 rounded-xl font-medium hover:opacity-90 flex items-center justify-center gap-2"><CreditCard size={16} />Lanjut ke Pembayaran</button>
      </div>
    </div>
    </div>
  );
}

// ─── BUYER ORDERS ────────────────────────────────────────────────────────────

function BuyerOrders({ orders, viewOrder }: { orders: BuyerOrder[]; viewOrder: (id: string) => void }) {
  const tabs: { key: OrderStatus | "all"; label: string }[] = [
    { key: "all", label: "Semua" }, { key: "menunggu", label: "Menunggu" },
    { key: "dikonfirmasi", label: "Dikonfirmasi" }, { key: "dalam_proses", label: "Dalam Proses" },
    { key: "selesai", label: "Selesai" }, { key: "dibatalkan", label: "Dibatalkan" },
  ];
  const [tab, setTab] = useState<OrderStatus | "all">("all");
  const list = orders.filter((o) => tab === "all" || o.status === tab);

  return (
    <div>
      <h1 className="font-display text-2xl text-[#2C2C2C] mb-5">Pesanan Saya</h1>
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {tabs.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)} className={`whitespace-nowrap px-4 py-2 rounded-full text-sm ${tab === t.key ? "bg-[#D8A7B1] text-white" : "bg-white border border-[#F5E6DA] text-gray-600"}`}>{t.label}</button>
        ))}
      </div>
      <div className="space-y-3">
        {list.map((o) => (
          <div key={o.id} className="bg-white rounded-2xl border border-[#F5E6DA] p-4 flex flex-col sm:flex-row gap-4">
            <Avatar id={o.sellerImg} size={56} />
            <div className="flex-1">
              <div className="flex items-center gap-3"><h3 className="font-medium text-[#2C2C2C]">{o.service}</h3><StatusBadge status={o.status} /></div>
              <p className="text-sm text-[#8C6A5D]">{o.sellerName}</p>
              <div className="flex flex-wrap gap-4 mt-2 text-xs text-gray-500">
                <span className="flex items-center gap-1"><Calendar size={12} />{o.date}, {o.time}</span>
                <span className="flex items-center gap-1"><MapPin size={12} />{o.address}</span>
              </div>
            </div>
            <div className="flex sm:flex-col items-end justify-between">
              <span className="font-display text-lg text-[#2C2C2C]">Rp {o.price}rb</span>
              <button onClick={() => viewOrder(o.id)} className="text-sm bg-[#F5E6DA] text-[#8C6A5D] px-4 py-1.5 rounded-lg">Lihat Detail</button>
            </div>
          </div>
        ))}
        {list.length === 0 && <p className="text-center text-gray-400 py-16">Belum ada pesanan di kategori ini.</p>}
      </div>
    </div>
  );
}

// ─── BUYER ORDER DETAIL ──────────────────────────────────────────────────────

function BuyerOrderDetail({ order, go, cancelOrder }: { order: BuyerOrder | undefined; go: (p: Page) => void; cancelOrder: (id: string) => void }) {
  if (!order) return <p className="text-center text-gray-400 py-16">Pesanan tidak ditemukan.</p>;
  return (
    <div className="max-w-3xl">
      <BackBtn onClick={() => go("buyer-orders")} label="Kembali ke Pesanan" />
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="font-display text-2xl text-[#2C2C2C]">{order.service}</h1><p className="text-sm text-gray-500">{order.id} · dibuat {order.createdAt}</p></div>
        <StatusBadge status={order.status} />
      </div>

      <div className="grid md:grid-cols-[1fr_1fr] gap-6">
        <div className="bg-white rounded-2xl border border-[#F5E6DA] p-5">
          <h2 className="font-medium text-[#2C2C2C] mb-4">Status Pesanan</h2>
          <div className="relative">
            {order.timeline.map((t, i) => (
              <div key={i} className="flex gap-4 pb-6 last:pb-0 relative">
                {i < order.timeline.length - 1 && <div className={`absolute left-[11px] top-6 bottom-0 w-0.5 ${t.done ? "bg-[#D8A7B1]" : "bg-gray-200"}`} />}
                <div className={`w-6 h-6 rounded-full flex items-center justify-center z-10 flex-shrink-0 ${t.done ? "bg-[#D8A7B1]" : "bg-gray-200"}`}>
                  {t.done ? <Check size={14} className="text-white" /> : <div className="w-2 h-2 rounded-full bg-gray-400" />}
                </div>
                <div>
                  <p className={`text-sm ${t.done ? "text-[#2C2C2C] font-medium" : "text-gray-400"}`}>{t.step}</p>
                  <p className="text-xs text-gray-400">{t.done ? t.time : "Menunggu"}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-[#F5E6DA] p-5 space-y-3 text-sm">
            <h2 className="font-medium text-[#2C2C2C]">Informasi Pesanan</h2>
            <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
              <Avatar id={order.sellerImg} size={44} />
              <div><p className="font-medium text-[#2C2C2C]">{order.sellerName}</p><p className="text-xs text-[#8C6A5D]">Penjual</p></div>
            </div>
            <Row label="Layanan" value={order.service} />
            <Row label="Tanggal" value={order.date} />
            <Row label="Waktu" value={order.time} />
            <Row label="Alamat" value={order.address} />
            <Row label="Catatan" value={order.notes || "-"} />
            <div className="flex justify-between pt-3 border-t border-gray-100">
              <span className="font-medium text-[#2C2C2C]">Total</span>
              <span className="font-display text-lg text-[#2C2C2C]">Rp {order.price}rb</span>
            </div>
          </div>
          <button onClick={() => go("buyer-messages")} className="w-full bg-[#D8A7B1] text-white py-3 rounded-xl flex items-center justify-center gap-2"><MessageCircle size={18} />Hubungi Penjual</button>
          {order.status === "menunggu" && (
            <button onClick={() => cancelOrder(order.id)} className="w-full border border-red-300 text-red-500 py-3 rounded-xl">Batalkan Pesanan</button>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between gap-4"><span className="text-gray-500">{label}</span><span className="text-[#2C2C2C] text-right">{value}</span></div>;
}

function BackBtn({ onClick, label = "Kembali" }: { onClick: () => void; label?: string }) {
  return (
    <button onClick={onClick} className="inline-flex items-center gap-1.5 text-sm text-[#8C6A5D] hover:text-[#2C2C2C] mb-5 transition-colors">
      <ChevronLeft size={16} />{label}
    </button>
  );
}

// ─── CHAT (shared) ───────────────────────────────────────────────────────────

function ChatView({ self }: { self: "buyer" | "seller" }) {
  const [active, setActive] = useState(0);
  const [msgs, setMsgs] = useState<Record<number, { me: boolean; text: string }[]>>({
    0: [{ me: false, text: "Halo! Terima kasih sudah memesan layanan saya." }, { me: true, text: "Sama-sama, saya tidak sabar!" }, { me: false, text: "Baik, sampai jumpa hari Sabtu ya!" }],
    1: [{ me: false, text: "Apakah boleh request desain custom?" }],
    2: [{ me: false, text: "Terima kasih atas ulasannya." }],
  });
  const [input, setInput] = useState("");
  const chat = CHATS[active];

  const send = () => {
    if (!input.trim()) return;
    setMsgs((m) => ({ ...m, [active]: [...(m[active] || []), { me: true, text: input }] }));
    setInput("");
  };

  return (
    <div className="grid md:grid-cols-[300px_1fr] gap-4 bg-white rounded-2xl border border-[#F5E6DA] overflow-hidden" style={{ height: "70vh" }}>
      <div className="border-r border-[#F5E6DA] overflow-y-auto">
        <div className="p-4 border-b border-[#F5E6DA]"><h2 className="font-display text-lg text-[#2C2C2C]">Pesan</h2></div>
        {CHATS.map((c, i) => (
          <button key={c.id} onClick={() => setActive(i)} className={`w-full flex items-center gap-3 p-4 text-left ${active === i ? "bg-[#F5E6DA]" : "hover:bg-gray-50"}`}>
            <Avatar id={c.img} size={44} />
            <div className="flex-1 min-w-0">
              <div className="flex justify-between"><p className="font-medium text-[#2C2C2C] text-sm">{c.name}</p><span className="text-xs text-gray-400">{c.time}</span></div>
              <p className="text-xs text-gray-500 truncate">{c.last}</p>
            </div>
            {c.unread > 0 && <span className="bg-[#D8A7B1] text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">{c.unread}</span>}
          </button>
        ))}
      </div>
      <div className="flex flex-col">
        <div className="p-4 border-b border-[#F5E6DA] flex items-center gap-3">
          <Avatar id={chat.img} size={40} />
          <div className="flex-1"><p className="font-medium text-[#2C2C2C]">{chat.name}</p><p className="text-xs text-green-500">Online</p></div>
          <Phone size={18} className="text-[#8C6A5D]" />
        </div>
        <div className="px-4 py-2 bg-[#F5E6DA] text-xs text-[#8C6A5D] flex items-center gap-2"><Calendar size={13} /> Referensi: {chat.ref}</div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {(msgs[active] || []).map((m, i) => (
            <div key={i} className={`flex ${m.me ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[70%] px-4 py-2 rounded-2xl text-sm ${m.me ? "bg-[#D8A7B1] text-white" : "bg-gray-100 text-[#2C2C2C]"}`}>{m.text}</div>
            </div>
          ))}
        </div>
        <div className="p-4 border-t border-[#F5E6DA] flex items-center gap-2">
          <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} className="flex-1 bg-gray-100 rounded-xl px-4 py-2.5 outline-none text-sm" placeholder={`Tulis pesan sebagai ${self === "buyer" ? "pembeli" : "penjual"}...`} />
          <button onClick={send} className="bg-[#D8A7B1] text-white p-2.5 rounded-xl"><Send size={18} /></button>
        </div>
      </div>
    </div>
  );
}

// ─── BUYER ACCOUNT ───────────────────────────────────────────────────────────

function BuyerAccount({ user, go, logout }: { user: AppUser | null; go: (p: Page) => void; logout: () => void }) {
  const [saved, setSaved] = useState(false);
  return (
    <div className="max-w-3xl space-y-6">
      <div className="bg-white rounded-2xl border border-[#F5E6DA] p-6 flex items-center gap-5">
        <Avatar id={user?.avatar || PROS[0].img} size={80} />
        <div className="flex-1">
          <h1 className="font-display text-2xl text-[#2C2C2C]">{user?.name || "Amelia Putri"}</h1>
          <p className="text-gray-500 text-sm">{user?.email || "amelia@mail.com"}</p>
          <p className="text-gray-500 text-sm flex items-center gap-1 mt-1"><MapPin size={13} />Surabaya, Jawa Timur</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[["Total Pemesanan", "12"], ["Selesai", "9"], ["Favorit", "4"]].map(([l, v]) => (
          <div key={l} className="bg-white rounded-2xl border border-[#F5E6DA] p-5 text-center">
            <p className="font-display text-2xl text-[#2C2C2C]">{v}</p><p className="text-xs text-gray-500">{l}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-[#F5E6DA] p-6">
        <h2 className="font-medium text-[#2C2C2C] mb-4">Edit Profil</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          <input className="border border-gray-200 rounded-xl px-4 py-3" defaultValue={user?.name || "Amelia Putri"} placeholder="Nama" />
          <input className="border border-gray-200 rounded-xl px-4 py-3" defaultValue="+62 812-3456-7890" placeholder="No. Telp" />
          <input className="border border-gray-200 rounded-xl px-4 py-3 sm:col-span-2" defaultValue="Jl. Tunjungan No. 12, Surabaya, Jawa Timur" placeholder="Alamat" />
        </div>
        <button onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2000); }} className="mt-4 bg-[#D8A7B1] text-white px-6 py-2.5 rounded-xl">{saved ? "Berhasil disimpan" : "Simpan Perubahan"}</button>
      </div>

      <div className="bg-white rounded-2xl border border-[#F5E6DA] p-6">
        <h2 className="font-medium text-[#2C2C2C] mb-4">Favorit</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {PROS.slice(0, 2).map((p) => <ProCard key={p.id} pro={p} onView={() => go("buyer-catalog")} />)}
        </div>
      </div>

      <button onClick={logout} className="flex items-center gap-2 text-red-500 border border-red-200 px-6 py-3 rounded-xl"><LogOut size={18} />Keluar</button>
    </div>
  );
}

// ─── SELLER LAYOUT ───────────────────────────────────────────────────────────

function SellerLayout({ page, go, user, logout, children }: { page: Page; go: (p: Page) => void; user: AppUser | null; logout: () => void; children: React.ReactNode }) {
  const nav: { key: Page; label: string; icon: typeof Home }[] = [
    { key: "seller-dashboard", label: "Dashboard", icon: Home },
    { key: "seller-orders", label: "Pesanan", icon: ShoppingBag },
    { key: "seller-services", label: "Layanan Saya", icon: Briefcase },
    { key: "seller-portfolio", label: "Portofolio", icon: ImageIcon },
    { key: "seller-analytics", label: "Analitik", icon: BarChart2 },
    { key: "seller-history", label: "Riwayat", icon: History },
    { key: "seller-messages", label: "Pesan", icon: MessageCircle },
    { key: "seller-profile", label: "Profil Saya", icon: User },
    { key: "seller-settings", label: "Pengaturan", icon: Settings },
  ];
  return (
    <div className="min-h-screen flex bg-gray-50">
      <aside className="w-64 bg-[#2C2C2C] text-white flex-col hidden md:flex sticky top-0 h-screen">
        <div className="p-5"><Logo light /></div>
        <div className="px-5 py-4 flex items-center gap-3 border-y border-white/10">
          <Avatar id={user?.avatar || PROS[0].img} size={44} />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.name || "Dewi Rahayu"}</p>
            <p className="text-[10px] text-gray-400 mt-0.5">Mitra BeautyLink</p>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {nav.map((n) => (
            <button key={n.key} onClick={() => go(n.key)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm ${page === n.key ? "bg-[#D8A7B1] text-white" : "text-gray-300 hover:bg-white/10"}`}>
              <n.icon size={18} />{n.label}
            </button>
          ))}
        </nav>
      </aside>
      <div className="flex-1 min-w-0">
        <div className="md:hidden bg-[#2C2C2C] text-white p-3 flex gap-1 overflow-x-auto">
          {nav.map((n) => (
            <button key={n.key} onClick={() => go(n.key)} className={`whitespace-nowrap px-3 py-2 rounded-lg text-xs ${page === n.key ? "bg-[#D8A7B1]" : ""}`}>{n.label}</button>
          ))}
        </div>
        <main className="p-5 md:p-8">{children}</main>
      </div>
    </div>
  );
}

// ─── SELLER DASHBOARD ────────────────────────────────────────────────────────

function SellerDashboard({ user, orders, updateStatus, go }: { user: AppUser | null; orders: SellerOrder[]; updateStatus: (id: string, s: OrderStatus) => void; go: (p: Page) => void }) {
  const baru = orders.filter((o) => o.status === "menunggu");
  const today = orders.filter((o) => o.status === "dikonfirmasi" || o.status === "dalam_proses");
  const selesai = orders.filter((o) => o.status === "selesai");
  const grossRevenue = selesai.reduce((s, o) => s + o.price, 0);
  const netRevenue = Math.round(grossRevenue * (1 - KOMISI));
  const feeTotal = grossRevenue - netRevenue;
  const kpis = [
    { label: "Total Pesanan", value: orders.length, icon: ShoppingBag, sub: `${selesai.length} selesai` },
    { label: "Pendapatan Bersih", value: `Rp ${netRevenue}rb`, icon: BarChart2, sub: "setelah komisi 10%" },
    { label: "Rating", value: "4.9", icon: Star, sub: `${orders.filter(o=>o.status==="selesai").length} ulasan` },
    { label: "Klien Baru", value: "8", icon: User, sub: "bulan ini" },
  ];
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl text-[#2C2C2C]">Selamat datang, {user?.name || "Dewi Rahayu"}!</h1>
        <p className="text-gray-500">Minggu, 22 Juni 2025</p>
      </div>

      {/* Komisi Info Banner */}
      <div className="bg-[#F5E6DA]/60 border border-[#D8A7B1]/30 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="w-10 h-10 bg-[#D8A7B1] rounded-xl flex items-center justify-center flex-shrink-0">
          <DollarSign size={20} className="text-white" />
        </div>
        <div className="flex-1">
          <p className="font-medium text-[#2C2C2C] text-sm">Sistem Komisi BeautyLink</p>
          <p className="text-xs text-gray-500 mt-0.5">
            Setiap pesanan masuk, BeautyLink mengambil komisi <strong className="text-[#8C6A5D]">10%</strong> sebagai biaya layanan platform.
            Anda menerima <strong className="text-[#8C6A5D]">90%</strong> dari setiap transaksi.
          </p>
        </div>
        {grossRevenue > 0 && (
          <div className="text-right flex-shrink-0 text-sm">
            <p className="text-gray-400 text-xs">Komisi dibayar ke platform</p>
            <p className="font-bold text-[#D8A7B1]">Rp {feeTotal}rb</p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => (
          <div key={k.label} className="bg-white rounded-2xl border border-[#F5E6DA] p-5">
            <div className="w-10 h-10 rounded-xl bg-[#F5E6DA] flex items-center justify-center mb-3"><k.icon size={18} className="text-[#8C6A5D]" /></div>
            <p className="font-display text-2xl text-[#2C2C2C]">{k.value}</p>
            <p className="text-xs font-medium text-gray-600">{k.label}</p>
            <p className="text-[10px] text-gray-400 mt-0.5">{k.sub}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <button onClick={() => go("seller-orders")} className="flex items-center gap-2 bg-[#D8A7B1] text-white px-5 py-2.5 rounded-xl text-sm hover:opacity-90"><ShoppingBag size={16} />Kelola Pesanan</button>
        <button onClick={() => go("seller-messages")} className="flex items-center gap-2 bg-white border border-[#D8A7B1] text-[#8C6A5D] px-5 py-2.5 rounded-xl text-sm hover:bg-[#F5E6DA] transition-colors"><MessageCircle size={16} />Pesan Klien</button>
        <button onClick={() => go("seller-history")} className="flex items-center gap-2 bg-white border border-[#F5E6DA] text-gray-600 px-5 py-2.5 rounded-xl text-sm hover:bg-gray-50 transition-colors"><History size={16} />Riwayat Pesanan</button>
      </div>

      <div>
        <h2 className="font-display text-xl text-[#2C2C2C] mb-3">Pesanan Baru</h2>
        <div className="space-y-3">
          {baru.map((o) => (
            <div key={o.id} className="bg-white rounded-2xl border border-[#F5E6DA] p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <Avatar id={o.buyerImg} size={48} />
              <div className="flex-1">
                <p className="font-medium text-[#2C2C2C]">{o.buyerName}</p>
                <p className="text-sm text-[#8C6A5D]">{o.service} · {o.date}, {o.time}</p>
              </div>
              <span className="font-display text-lg text-[#2C2C2C]">Rp {o.price}rb</span>
              <div className="flex gap-2 flex-wrap">
                <button onClick={() => updateStatus(o.id, "dikonfirmasi")} className="bg-[#D8A7B1] text-white px-4 py-2 rounded-lg text-sm">Terima</button>
                <button onClick={() => updateStatus(o.id, "dibatalkan")} className="border border-gray-300 text-gray-600 px-4 py-2 rounded-lg text-sm">Tolak</button>
                <button onClick={() => go("seller-messages")} className="border border-[#D8A7B1] text-[#8C6A5D] px-4 py-2 rounded-lg text-sm flex items-center gap-1"><MessageCircle size={14} />Chat</button>
              </div>
            </div>
          ))}
          {baru.length === 0 && <p className="text-gray-400 text-sm bg-white rounded-2xl border border-[#F5E6DA] p-6 text-center">Tidak ada pesanan baru.</p>}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#F5E6DA] p-5">
        <h2 className="font-display text-xl text-[#2C2C2C] mb-4">Pendapatan</h2>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={REVENUE}>
            <defs><linearGradient id="rev" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#D8A7B1" stopOpacity={0.6} /><stop offset="95%" stopColor="#D8A7B1" stopOpacity={0} /></linearGradient></defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#F5E6DA" />
            <XAxis dataKey="month" stroke="#8C6A5D" fontSize={12} />
            <YAxis stroke="#8C6A5D" fontSize={12} />
            <Tooltip />
            <Area type="monotone" dataKey="revenue" stroke="#8C6A5D" fill="url(#rev)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-2xl border border-[#F5E6DA] p-5">
        <h2 className="font-display text-xl text-[#2C2C2C] mb-4">Jadwal Hari Ini</h2>
        <div className="space-y-3">
          {today.map((o) => (
            <div key={o.id} className="flex items-center gap-4 p-3 rounded-xl bg-[#F5E6DA]">
              <span className="font-display text-lg text-[#8C6A5D] w-16">{o.time}</span>
              <Avatar id={o.buyerImg} size={36} />
              <div className="flex-1"><p className="font-medium text-[#2C2C2C] text-sm">{o.buyerName}</p><p className="text-xs text-gray-500">{o.service} · {o.address}</p></div>
              <StatusBadge status={o.status} />
              <button onClick={() => go("seller-messages")} className="ml-2 p-2 border border-[#D8A7B1] text-[#8C6A5D] rounded-lg hover:bg-[#F5E6DA] transition-colors" title="Chat dengan klien"><MessageCircle size={16} /></button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── SELLER ORDERS ───────────────────────────────────────────────────────────

function SellerOrders({ orders, updateStatus, go }: { orders: SellerOrder[]; updateStatus: (id: string, s: OrderStatus) => void; go: (p: Page) => void }) {
  const tabs: { key: OrderStatus; label: string }[] = [
    { key: "menunggu", label: "Baru" }, { key: "dikonfirmasi", label: "Dikonfirmasi" },
    { key: "dalam_proses", label: "Dalam Proses" }, { key: "selesai", label: "Selesai" },
    { key: "dibatalkan", label: "Dibatalkan" },
  ];
  const [tab, setTab] = useState<OrderStatus>("menunggu");
  const list = orders.filter((o) => o.status === tab);

  return (
    <div>
      <h1 className="font-display text-2xl text-[#2C2C2C] mb-5">Pesanan</h1>
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {tabs.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)} className={`whitespace-nowrap px-4 py-2 rounded-full text-sm ${tab === t.key ? "bg-[#D8A7B1] text-white" : "bg-white border border-[#F5E6DA] text-gray-600"}`}>{t.label}</button>
        ))}
      </div>
      <div className="space-y-3">
        {list.map((o) => (
          <div key={o.id} className="bg-white rounded-2xl border border-[#F5E6DA] p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <Avatar id={o.buyerImg} size={56} />
              <div className="flex-1">
                <div className="flex items-center gap-3"><h3 className="font-medium text-[#2C2C2C]">{o.buyerName}</h3><StatusBadge status={o.status} /></div>
                <p className="text-sm text-[#8C6A5D]">{o.service}</p>
                <div className="flex flex-wrap gap-4 mt-2 text-xs text-gray-500">
                  <span className="flex items-center gap-1"><Calendar size={12} />{o.date}, {o.time}</span>
                  <span className="flex items-center gap-1"><MapPin size={12} />{o.address}</span>
                  <span className="flex items-center gap-1"><Phone size={12} />{o.phone}</span>
                </div>
                {o.notes && <p className="text-xs text-gray-500 mt-2 italic">"{o.notes}"</p>}
              </div>
              <div className="text-right flex-shrink-0">
                <p className="font-display text-lg text-[#2C2C2C]">Rp {o.price}rb</p>
                <p className="text-[10px] text-gray-400">harga layanan</p>
                {o.status === "selesai" && (
                  <div className="mt-1 space-y-0.5 text-right">
                    <p className="text-[10px] text-red-400">−Rp {Math.round(o.price * KOMISI)}rb <span className="text-gray-400">(komisi 10%)</span></p>
                    <p className="text-sm font-bold text-emerald-600">Rp {Math.round(o.price * (1 - KOMISI))}rb <span className="text-[10px] font-normal text-gray-400">diterima</span></p>
                  </div>
                )}
              </div>
            </div>
            <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
              {o.status === "menunggu" && <>
                <button onClick={() => updateStatus(o.id, "dikonfirmasi")} className="bg-[#D8A7B1] text-white px-4 py-2 rounded-lg text-sm">Terima</button>
                <button onClick={() => updateStatus(o.id, "dibatalkan")} className="border border-gray-300 text-gray-600 px-4 py-2 rounded-lg text-sm">Tolak</button>
              </>}
              {o.status === "dikonfirmasi" && <button onClick={() => updateStatus(o.id, "dalam_proses")} className="bg-[#8C6A5D] text-white px-4 py-2 rounded-lg text-sm">Mulai Proses</button>}
              {o.status === "dalam_proses" && <button onClick={() => updateStatus(o.id, "selesai")} className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm">Tandai Selesai</button>}
              {(o.status === "selesai" || o.status === "dibatalkan") && <span className="text-sm text-gray-400">Tidak ada tindakan tersedia</span>}
              <button onClick={() => go("seller-messages")} className="ml-auto flex items-center gap-1.5 border border-[#D8A7B1] text-[#8C6A5D] px-4 py-2 rounded-lg text-sm hover:bg-[#F5E6DA] transition-colors"><MessageCircle size={15} />Chat Klien</button>
            </div>
          </div>
        ))}
        {list.length === 0 && <p className="text-center text-gray-400 py-16">Tidak ada pesanan.</p>}
      </div>
    </div>
  );
}

// ─── SELLER SERVICES ─────────────────────────────────────────────────────────

function SellerServices({ services, toggle, remove, add }: { services: SellerService[]; toggle: (id: number) => void; remove: (id: number) => void; add: (s: SellerService) => void }) {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState("");
  const [confirmDel, setConfirmDel] = useState<number | null>(null);

  const submit = () => {
    if (!name || !price) return;
    add({ id: Date.now(), name, price: +price, duration: duration || "1 jam", popular: false, active: true, bookings: 0 });
    setName(""); setPrice(""); setDuration(""); setShowForm(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-display text-2xl text-[#2C2C2C]">Layanan Saya</h1>
        <button onClick={() => setShowForm((s) => !s)} className="bg-[#D8A7B1] text-white px-4 py-2 rounded-xl flex items-center gap-2 text-sm"><Plus size={16} />Tambah Layanan</button>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl border border-[#D8A7B1] p-5 mb-5 grid sm:grid-cols-4 gap-3 items-end">
          <div><label className="text-xs text-gray-500">Nama Layanan</label><input value={name} onChange={(e) => setName(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 mt-1" /></div>
          <div><label className="text-xs text-gray-500">Harga (rb)</label><input value={price} onChange={(e) => setPrice(e.target.value)} type="number" className="w-full border border-gray-200 rounded-lg px-3 py-2 mt-1" /></div>
          <div><label className="text-xs text-gray-500">Durasi</label><input value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="1 jam" className="w-full border border-gray-200 rounded-lg px-3 py-2 mt-1" /></div>
          <button onClick={submit} className="bg-[#D8A7B1] text-white py-2 rounded-lg">Simpan</button>
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        {services.map((s) => (
          <div key={s.id} className={`bg-white rounded-2xl border p-5 ${s.active ? "border-[#F5E6DA]" : "border-gray-200 opacity-60"}`}>
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-medium text-[#2C2C2C]">{s.name}</h3>
                  {s.popular && <span className="text-xs bg-[#F5E6DA] text-[#8C6A5D] px-2 py-0.5 rounded-full">Populer</span>}
                </div>
                <p className="text-sm text-gray-500 flex items-center gap-1 mt-1"><Clock size={13} />{s.duration} · {s.bookings} pemesanan</p>
              </div>
              <span className="font-display text-lg text-[#2C2C2C]">Rp {s.price}rb</span>
            </div>
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
              <button onClick={() => toggle(s.id)} className="flex items-center gap-2 text-sm">
                <span className={`w-10 h-5 rounded-full relative transition ${s.active ? "bg-[#D8A7B1]" : "bg-gray-300"}`}><span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition ${s.active ? "left-5" : "left-0.5"}`} /></span>
                <span className="text-gray-600">{s.active ? "Aktif" : "Nonaktif"}</span>
              </button>
              <div className="flex gap-2">
                <button className="p-2 text-gray-400 hover:text-[#8C6A5D]"><Edit size={16} /></button>
                {confirmDel === s.id ? (
                  <div className="flex gap-1 items-center">
                    <span className="text-xs text-red-500">Hapus?</span>
                    <button onClick={() => { remove(s.id); setConfirmDel(null); }} className="text-xs bg-red-500 text-white px-2 py-1 rounded">Ya</button>
                    <button onClick={() => setConfirmDel(null)} className="text-xs px-2 py-1 rounded border">Batal</button>
                  </div>
                ) : (
                  <button onClick={() => setConfirmDel(s.id)} className="p-2 text-gray-400 hover:text-red-500"><Trash2 size={16} /></button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── SELLER PORTFOLIO ────────────────────────────────────────────────────────

function SellerPortfolio({ go }: { go: (p: Page) => void }) {
  const tabs = ["Semua", "Pengantin", "Glam", "Natural", "Editorial"];
  const [tab, setTab] = useState("Semua");
  return (
    <div>
      <BackBtn onClick={() => go("seller-dashboard")} label="Kembali ke Dashboard" />
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-display text-2xl text-[#2C2C2C]">Portofolio</h1>
        <button className="bg-[#D8A7B1] text-white px-4 py-2 rounded-xl flex items-center gap-2 text-sm"><Upload size={16} />Unggah Foto</button>
      </div>
      <div className="flex gap-2 mb-6 overflow-x-auto">
        {tabs.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`whitespace-nowrap px-4 py-2 rounded-full text-sm ${tab === t ? "bg-[#D8A7B1] text-white" : "bg-white border border-[#F5E6DA] text-gray-600"}`}>{t}</button>
        ))}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {PORTFOLIO_IMGS.map((id) => (
          <div key={id} className="group relative rounded-2xl overflow-hidden">
            <img src={IMG(id, 500)} alt="" className="w-full h-56 object-cover" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
              <button className="bg-white text-red-500 p-3 rounded-full"><Trash2 size={18} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── SELLER ANALYTICS ────────────────────────────────────────────────────────

function SellerAnalytics({ services, go }: { services: SellerService[]; go: (p: Page) => void }) {
  const ratingDist = [{ s: 5, p: 78 }, { s: 4, p: 16 }, { s: 3, p: 4 }, { s: 2, p: 1 }, { s: 1, p: 1 }];
  const clients = [
    { name: "Amelia Putri", img: "1513097633097-329a3a64e0d4", spent: "Rp 1.500rb", orders: 3 },
    { name: "Rahma Sari", img: "1494790108377-be9c29b29330", spent: "Rp 900rb", orders: 2 },
    { name: "Sinta Dewi", img: "1649450529618-a0c22191462d", spent: "Rp 1.000rb", orders: 2 },
  ];
  return (
    <div className="space-y-8">
      <BackBtn onClick={() => go("seller-dashboard")} label="Kembali ke Dashboard" />
      <h1 className="font-display text-2xl text-[#2C2C2C]">Analitik</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[["Total Pendapatan", "Rp 26.200rb"], ["Total Pemesanan", "197"], ["Rating Rata-rata", "4.9"], ["Tingkat Penyelesaian", "96%"]].map(([l, v]) => (
          <div key={l} className="bg-white rounded-2xl border border-[#F5E6DA] p-5"><p className="font-display text-2xl text-[#2C2C2C]">{v}</p><p className="text-xs text-gray-500">{l}</p></div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-[#F5E6DA] p-5">
          <h2 className="font-medium text-[#2C2C2C] mb-4">Tren Pendapatan</h2>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={REVENUE}>
              <defs><linearGradient id="rev2" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#D8A7B1" stopOpacity={0.6} /><stop offset="95%" stopColor="#D8A7B1" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F5E6DA" /><XAxis dataKey="month" fontSize={12} stroke="#8C6A5D" /><YAxis fontSize={12} stroke="#8C6A5D" /><Tooltip />
              <Area type="monotone" dataKey="revenue" stroke="#8C6A5D" fill="url(#rev2)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white rounded-2xl border border-[#F5E6DA] p-5">
          <h2 className="font-medium text-[#2C2C2C] mb-4">Pemesanan per Bulan</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={REVENUE}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F5E6DA" /><XAxis dataKey="month" fontSize={12} stroke="#8C6A5D" /><YAxis fontSize={12} stroke="#8C6A5D" /><Tooltip />
              <Bar dataKey="bookings" fill="#D8A7B1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white rounded-2xl border border-[#F5E6DA] p-5">
          <h2 className="font-medium text-[#2C2C2C] mb-4">Popularitas Layanan</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={services} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#F5E6DA" /><XAxis type="number" fontSize={12} stroke="#8C6A5D" /><YAxis type="category" dataKey="name" width={120} fontSize={11} stroke="#8C6A5D" /><Tooltip />
              <Bar dataKey="bookings" fill="#8C6A5D" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white rounded-2xl border border-[#F5E6DA] p-5">
          <h2 className="font-medium text-[#2C2C2C] mb-4">Distribusi Rating</h2>
          {ratingDist.map((r) => (
            <div key={r.s} className="flex items-center gap-3 mb-3">
              <span className="text-sm w-8 flex items-center gap-1">{r.s}<Star size={12} className="fill-amber-400 text-amber-400" /></span>
              <div className="flex-1 h-2.5 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-[#D8A7B1]" style={{ width: `${r.p}%` }} /></div>
              <span className="text-xs text-gray-500 w-10 text-right">{r.p}%</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#F5E6DA] p-5">
        <h2 className="font-medium text-[#2C2C2C] mb-4">Klien Teratas</h2>
        <div className="space-y-3">
          {clients.map((c) => (
            <div key={c.name} className="flex items-center gap-3">
              <Avatar id={c.img} size={40} />
              <div className="flex-1"><p className="font-medium text-[#2C2C2C] text-sm">{c.name}</p><p className="text-xs text-gray-500">{c.orders} pemesanan</p></div>
              <span className="font-display text-[#8C6A5D]">{c.spent}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── SELLER PROFILE ──────────────────────────────────────────────────────────

function SellerProfile({ user, go }: { user: AppUser | null; go: (p: Page) => void }) {
  const [saved, setSaved] = useState(false);
  return (
    <div className="max-w-3xl space-y-6">
      <BackBtn onClick={() => go("seller-dashboard")} label="Kembali ke Dashboard" />
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl text-[#2C2C2C]">Profil Saya</h1>
        <button onClick={() => go("buyer-pro-profile")} className="flex items-center gap-2 border border-[#D8A7B1] text-[#8C6A5D] px-4 py-2 rounded-xl text-sm"><Eye size={16} />Pratinjau Profil Publik</button>
      </div>

      <div className="bg-white rounded-2xl border border-[#F5E6DA] p-6">
        <div className="flex items-center gap-5 mb-6">
          <div className="relative"><Avatar id={user?.avatar || PROS[0].img} size={80} /><button className="absolute bottom-0 right-0 bg-[#D8A7B1] text-white p-1.5 rounded-full"><Camera size={14} /></button></div>
          <div><p className="font-medium text-[#2C2C2C]">{user?.name || "Dewi Rahayu"}</p><p className="text-sm text-[#8C6A5D]">Makeup Artist · Surabaya</p></div>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div><label className="text-xs text-gray-500">Nama</label><input defaultValue={user?.name || "Dewi Rahayu"} className="w-full border border-gray-200 rounded-xl px-4 py-3 mt-1" /></div>
          <div><label className="text-xs text-gray-500">Tahun Pengalaman</label><input defaultValue="8" type="number" className="w-full border border-gray-200 rounded-xl px-4 py-3 mt-1" /></div>
          <div><label className="text-xs text-gray-500">Lokasi (Kota Jawa Timur)</label>
            <select className="w-full border border-gray-200 rounded-xl px-4 py-3 mt-1">{JATIM_CITIES.map((c) => <option key={c}>{c}</option>)}</select>
          </div>
          <div><label className="text-xs text-gray-500">Keahlian</label>
            <select className="w-full border border-gray-200 rounded-xl px-4 py-3 mt-1">{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
          </div>
          <div className="sm:col-span-2"><label className="text-xs text-gray-500">Bio</label><textarea rows={3} defaultValue="Makeup artist profesional dengan pengalaman 8 tahun di bidang pengantin dan editorial. Berbasis di Surabaya, melayani seluruh Jawa Timur." className="w-full border border-gray-200 rounded-xl px-4 py-3 mt-1" /></div>
          <div><label className="text-xs text-gray-500">Instagram</label><input defaultValue="@dewi.makeup" className="w-full border border-gray-200 rounded-xl px-4 py-3 mt-1" /></div>
          <div><label className="text-xs text-gray-500">TikTok</label><input defaultValue="@dewimua" className="w-full border border-gray-200 rounded-xl px-4 py-3 mt-1" /></div>
        </div>
        <button onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2000); }} className="mt-5 bg-[#D8A7B1] text-white px-6 py-2.5 rounded-xl">{saved ? "Berhasil disimpan" : "Simpan"}</button>
      </div>
    </div>
  );
}

// ─── SELLER SETTINGS ─────────────────────────────────────────────────────────

function SellerSettings({ logout, go }: { logout: () => void; go: (p: Page) => void }) {
  const [notif, setNotif] = useState({ email: true, wa: true, push: false });
  const days = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
  const [open, setOpen] = useState<Record<string, boolean>>(Object.fromEntries(days.map((d) => [d, d !== "Minggu"])));
  const [zones, setZones] = useState<string[]>(["Surabaya", "Sidoarjo", "Gresik"]);

  const Toggle = ({ on, onClick }: { on: boolean; onClick: () => void }) => (
    <button onClick={onClick} className={`w-11 h-6 rounded-full relative transition ${on ? "bg-[#D8A7B1]" : "bg-gray-300"}`}><span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition ${on ? "left-5" : "left-0.5"}`} /></button>
  );

  return (
    <div className="max-w-3xl space-y-6">
      <BackBtn onClick={() => go("seller-dashboard")} label="Kembali ke Dashboard" />
      <h1 className="font-display text-2xl text-[#2C2C2C]">Pengaturan</h1>

      <div className="bg-white rounded-2xl border border-[#F5E6DA] p-6">
        <h2 className="font-medium text-[#2C2C2C] mb-4">Notifikasi</h2>
        {([["email", "Email"], ["wa", "WhatsApp"], ["push", "Push Notification"]] as const).map(([k, l]) => (
          <div key={k} className="flex items-center justify-between py-2"><span className="text-sm text-gray-600">{l}</span><Toggle on={notif[k]} onClick={() => setNotif((n) => ({ ...n, [k]: !n[k] }))} /></div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-[#F5E6DA] p-6">
        <h2 className="font-medium text-[#2C2C2C] mb-4">Keamanan — Ubah Kata Sandi</h2>
        <div className="space-y-3">
          <input type="password" placeholder="Kata sandi lama" className="w-full border border-gray-200 rounded-xl px-4 py-3" />
          <input type="password" placeholder="Kata sandi baru" className="w-full border border-gray-200 rounded-xl px-4 py-3" />
          <input type="password" placeholder="Konfirmasi kata sandi baru" className="w-full border border-gray-200 rounded-xl px-4 py-3" />
        </div>
        <button className="mt-4 bg-[#8C6A5D] text-white px-6 py-2.5 rounded-xl">Perbarui Kata Sandi</button>
      </div>

      <div className="bg-white rounded-2xl border border-[#F5E6DA] p-6">
        <h2 className="font-medium text-[#2C2C2C] mb-4">Jam Operasional</h2>
        {days.map((d) => (
          <div key={d} className="flex items-center gap-4 py-2">
            <Toggle on={open[d]} onClick={() => setOpen((o) => ({ ...o, [d]: !o[d] }))} />
            <span className="text-sm text-gray-600 w-20">{d}</span>
            {open[d] ? (
              <div className="flex items-center gap-2 text-sm"><input defaultValue="09:00" className="border border-gray-200 rounded-lg px-2 py-1 w-20" /><span>—</span><input defaultValue="18:00" className="border border-gray-200 rounded-lg px-2 py-1 w-20" /></div>
            ) : <span className="text-sm text-gray-400">Tutup</span>}
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-[#F5E6DA] p-6">
        <h2 className="font-medium text-[#2C2C2C] mb-4">Rekening Bank</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          <input defaultValue="Bank Mandiri" placeholder="Nama Bank" className="border border-gray-200 rounded-xl px-4 py-3" />
          <input defaultValue="1234567890" placeholder="No. Rekening" className="border border-gray-200 rounded-xl px-4 py-3" />
          <input defaultValue="Dewi Rahayu" placeholder="Nama Pemilik" className="border border-gray-200 rounded-xl px-4 py-3" />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#F5E6DA] p-6">
        <h2 className="font-medium text-[#2C2C2C] mb-4">Zona Layanan (Jawa Timur)</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {JATIM_CITIES.map((c) => (
            <label key={c} className="flex items-center gap-2 text-sm text-gray-600">
              <input type="checkbox" checked={zones.includes(c)} onChange={() => setZones((z) => z.includes(c) ? z.filter((x) => x !== c) : [...z, c])} className="accent-[#D8A7B1]" />{c}
            </label>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#F5E6DA] p-6">
        <h2 className="font-medium text-[#2C2C2C] mb-2">Keluar dari Akun</h2>
        <p className="text-sm text-gray-500 mb-4">Keluar dari akun profesional Anda di perangkat ini. Data dan pengaturan akan tetap tersimpan.</p>
        <button onClick={logout} className="flex items-center gap-2 text-red-500 border border-red-200 px-6 py-3 rounded-xl hover:bg-red-50 transition-colors font-medium">
          <LogOut size={18} />Keluar dari Akun
        </button>
      </div>

      <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
        <h2 className="font-medium text-red-600 mb-2 flex items-center gap-2"><AlertTriangle size={18} />Zona Berbahaya</h2>
        <p className="text-sm text-red-500 mb-4">Menghapus akun bersifat permanen dan tidak dapat dibatalkan.</p>
        <button className="bg-red-500 text-white px-6 py-2.5 rounded-xl">Hapus Akun</button>
      </div>
    </div>
  );
}

// ─── SELLER HISTORY ──────────────────────────────────────────────────────────

function SellerHistory({ orders, go }: { orders: SellerOrder[]; go: (p: Page) => void }) {
  const [tab, setTab] = useState<"selesai" | "dibatalkan">("selesai");
  const completed = orders.filter((o) => o.status === "selesai");
  const cancelled = orders.filter((o) => o.status === "dibatalkan");
  const list = tab === "selesai" ? completed : cancelled;
  const totalRevenue = completed.reduce((s, o) => s + o.price, 0);

  return (
    <div className="space-y-6">
      <BackBtn onClick={() => go("seller-dashboard")} label="Kembali ke Dashboard" />
      <h1 className="font-display text-2xl text-[#2C2C2C]">Riwayat Pesanan</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#F5E6DA] p-5">
          <p className="font-display text-3xl text-[#2C2C2C]">{completed.length}</p>
          <p className="text-xs text-gray-500 mt-1">Pesanan Selesai</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#F5E6DA] p-5">
          <p className="font-display text-3xl text-[#2C2C2C]">Rp {totalRevenue}rb</p>
          <p className="text-xs text-gray-500 mt-1">Pendapatan Kotor</p>
        </div>
        <div className="bg-[#F5E6DA]/60 rounded-2xl border border-[#D8A7B1]/30 p-5">
          <p className="font-display text-3xl text-emerald-600">Rp {Math.round(totalRevenue * (1 - KOMISI))}rb</p>
          <p className="text-xs text-gray-500 mt-1">Pendapatan Bersih (90%)</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#F5E6DA] p-5">
          <p className="font-display text-3xl text-[#D8A7B1]">Rp {Math.round(totalRevenue * KOMISI)}rb</p>
          <p className="text-xs text-gray-500 mt-1">Komisi Platform (10%)</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setTab("selesai")}
          className={`px-5 py-2 rounded-full text-sm font-medium transition-colors ${tab === "selesai" ? "bg-green-500 text-white" : "bg-white border border-[#F5E6DA] text-gray-600 hover:bg-green-50"}`}
        >
          Selesai ({completed.length})
        </button>
        <button
          onClick={() => setTab("dibatalkan")}
          className={`px-5 py-2 rounded-full text-sm font-medium transition-colors ${tab === "dibatalkan" ? "bg-red-500 text-white" : "bg-white border border-[#F5E6DA] text-gray-600 hover:bg-red-50"}`}
        >
          Dibatalkan ({cancelled.length})
        </button>
      </div>

      {/* Order List */}
      <div className="space-y-3">
        {list.map((o) => (
          <div key={o.id} className="bg-white rounded-2xl border border-[#F5E6DA] p-5">
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
              <Avatar id={o.buyerImg} size={52} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 flex-wrap">
                  <h3 className="font-medium text-[#2C2C2C]">{o.buyerName}</h3>
                  <StatusBadge status={o.status} />
                </div>
                <p className="text-sm text-[#8C6A5D] mt-0.5">{o.service}</p>
                <div className="flex flex-wrap gap-4 mt-2 text-xs text-gray-500">
                  <span className="flex items-center gap-1"><Calendar size={12} />{o.date}, {o.time}</span>
                  <span className="flex items-center gap-1"><MapPin size={12} />{o.address}</span>
                  <span className="flex items-center gap-1"><Phone size={12} />{o.phone}</span>
                  <span className="text-gray-400">Dipesan: {o.createdAt}</span>
                </div>
                {o.notes && <p className="text-xs text-gray-400 mt-1.5 italic">"{o.notes}"</p>}
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-xs text-gray-400">#{o.id}</p>
                <p className="font-display text-lg text-[#2C2C2C]">Rp {o.price}rb</p>
                {o.status === "selesai" && (
                  <div className="mt-1 space-y-0.5">
                    <p className="text-[10px] text-red-400">−Rp {Math.round(o.price * KOMISI)}rb komisi</p>
                    <p className="text-sm font-bold text-emerald-600">Rp {Math.round(o.price * (1 - KOMISI))}rb bersih</p>
                  </div>
                )}
              </div>
            </div>
            {tab === "selesai" && (
              <div className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-3">
                <button onClick={() => go("seller-messages")} className="flex items-center gap-1.5 text-sm border border-[#D8A7B1] text-[#8C6A5D] px-4 py-2 rounded-lg hover:bg-[#F5E6DA] transition-colors">
                  <MessageCircle size={15} />Chat Klien
                </button>
                <span className="text-xs text-green-600 flex items-center gap-1"><CheckCircle size={13} />Layanan berhasil diselesaikan</span>
              </div>
            )}
          </div>
        ))}
        {list.length === 0 && (
          <div className="text-center py-16 bg-white rounded-2xl border border-[#F5E6DA]">
            <History size={40} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-400">Belum ada riwayat pesanan {tab === "selesai" ? "selesai" : "dibatalkan"}.</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── ROOT APP ────────────────────────────────────────────────────────────────

// ─── BUYER PAYMENT ───────────────────────────────────────────────────────────

const QR_BITS = [1,1,0,0,1,1,0,0,1,0,1,0,0,1,1,0,0,1,1,0,0,1,0,1,1,0,0,1,1,0,0,1,
                 1,0,0,1,0,1,0,0,1,1,0,0,1,1,0,1,1,0,1,1,0,0,1,1,0,0,1,1,0,1,1,0];

function BuyerPayment({ order, go }: { order: BuyerOrder | undefined; go: (p: Page) => void }) {
  const [method, setMethod] = useState<"bank" | "qris" | "ewallet" | "cc">("bank");
  const [bank, setBank] = useState("BCA");
  const [wallet, setWallet] = useState("GoPay");
  const [promo, setPromo] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState("");
  const [success, setSuccess] = useState(false);

  if (!order) { go("buyer-orders"); return null; }

  const price = order.price;
  const adminFee = Math.round(price * 0.05);
  const discount = promoApplied ? Math.round(price * 0.1) : 0;
  const total = price + adminFee - discount;

  const applyPromo = () => {
    if (promo.toUpperCase() === "BEAUTY10") {
      setPromoApplied(true); setPromoError("");
    } else {
      setPromoError("Kode promo tidak valid atau sudah kadaluarsa"); setPromoApplied(false);
    }
  };

  const BANKS = [
    { name: "BCA", va: "7340-0001-2345-6789", bg: "#003087" },
    { name: "Mandiri", va: "8900-0009-8765-4321", bg: "#1A4B8C" },
    { name: "BNI", va: "8808-8900-0011-2233", bg: "#F37021" },
    { name: "BRI", va: "0001-2345-6789-0123", bg: "#00529B" },
  ];
  const selBank = BANKS.find((b) => b.name === bank) || BANKS[0];

  const WALLETS = [
    { name: "GoPay", bg: "#00AED6", letter: "G" },
    { name: "OVO", bg: "#4C3494", letter: "O" },
    { name: "Dana", bg: "#118EEA", letter: "D" },
    { name: "ShopeePay", bg: "#EE4D2D", letter: "S" },
  ];
  const selWallet = WALLETS.find((w) => w.name === wallet) || WALLETS[0];

  if (success) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4 py-10">
        <div className="bg-white border border-[#F5E6DA] rounded-3xl p-10 max-w-md w-full text-center shadow-xl">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={40} className="text-emerald-500" />
          </div>
          <h2 className="font-display text-3xl font-bold text-[#2C2C2C] mb-2">Pembayaran Berhasil!</h2>
          <p className="text-gray-500 mb-1">Pesanan Anda sedang diproses</p>
          <p className="text-xs font-mono text-gray-400 mb-6">ID Pesanan: {order.id}</p>
          <div className="bg-[#F5E6DA]/50 rounded-2xl p-5 text-left space-y-2.5 mb-7">
            {[
              ["Layanan", order.service],
              ["Profesional", order.sellerName],
              ["Tanggal", order.date],
              ["Jam", order.time],
              ["Lokasi", order.address],
            ].map(([l, v]) => (
              <div key={l} className="flex justify-between text-sm">
                <span className="text-gray-500">{l}</span>
                <span className="font-medium text-[#2C2C2C] text-right max-w-[55%]">{v}</span>
              </div>
            ))}
            <div className="flex justify-between font-bold border-t border-[#F5E6DA] pt-2.5 mt-1">
              <span className="text-[#2C2C2C]">Total Dibayar</span>
              <span className="text-[#D8A7B1] text-xl font-display">Rp {total}rb</span>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => go("buyer-orders")} className="flex-1 py-3 border border-[#D8A7B1] text-[#D8A7B1] rounded-xl text-sm font-medium hover:bg-[#D8A7B1]/10 transition-colors">
              Lihat Pesanan
            </button>
            <button onClick={() => go("buyer-home")} className="flex-1 py-3 bg-[#D8A7B1] text-white rounded-xl text-sm font-medium hover:bg-[#C99AA4] transition-colors">
              Beranda
            </button>
          </div>
        </div>
      </div>
    );
  }

  const methodTabs = [
    { key: "bank", label: "Transfer Bank", icon: "🏦" },
    { key: "qris", label: "QRIS", icon: "⬛" },
    { key: "ewallet", label: "E-Wallet", icon: "📱" },
    { key: "cc", label: "Kartu Kredit", icon: "💳" },
  ] as const;

  return (
    <div>
      <BackBtn onClick={() => go("buyer-booking")} label="Kembali ke Pemesanan" />
      <h1 className="font-display text-2xl text-[#2C2C2C] mb-6">Pembayaran</h1>

      <div className="grid md:grid-cols-[1fr_320px] gap-6">
        {/* ── Kolom Kiri ── */}
        <div className="space-y-5">

          {/* 1. Ringkasan Pesanan */}
          <div className="bg-white rounded-2xl border border-[#F5E6DA] p-5">
            <h2 className="font-medium text-[#2C2C2C] mb-4 flex items-center gap-2">
              <span className="w-6 h-6 bg-[#D8A7B1] text-white rounded-full flex items-center justify-center text-xs font-bold">1</span>
              Ringkasan Pesanan
            </h2>
            <div className="flex items-center gap-4 pb-4 border-b border-[#F5E6DA]">
              <Avatar id={order.sellerImg} size={52} />
              <div>
                <p className="font-semibold text-[#2C2C2C]">{order.sellerName}</p>
                <p className="text-sm text-[#8C6A5D]">{order.service}</p>
              </div>
              <div className="ml-auto text-right">
                <p className="text-xs text-gray-400">Harga layanan</p>
                <p className="font-display text-lg font-bold text-[#2C2C2C]">Rp {price}rb</p>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
              {[
                { label: "Tanggal", value: order.date },
                { label: "Waktu", value: order.time },
                { label: "Lokasi", value: order.address, full: true },
              ].map((item) => (
                <div key={item.label} className={`bg-[#F5E6DA]/30 rounded-xl p-3 ${item.full ? "col-span-2 sm:col-span-3" : ""}`}>
                  <p className="text-gray-400 text-xs mb-1">{item.label}</p>
                  <p className="font-medium text-[#2C2C2C] text-sm">{item.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 2. Metode Pembayaran */}
          <div className="bg-white rounded-2xl border border-[#F5E6DA] p-5">
            <h2 className="font-medium text-[#2C2C2C] mb-4 flex items-center gap-2">
              <span className="w-6 h-6 bg-[#D8A7B1] text-white rounded-full flex items-center justify-center text-xs font-bold">2</span>
              Metode Pembayaran
            </h2>

            {/* Tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-5">
              {methodTabs.map((m) => (
                <button
                  key={m.key}
                  onClick={() => setMethod(m.key)}
                  className={`py-2.5 px-2 rounded-xl text-xs font-medium text-center border transition-all ${
                    method === m.key
                      ? "bg-[#D8A7B1] text-white border-[#D8A7B1] shadow-sm"
                      : "border-gray-200 text-gray-600 hover:border-[#D8A7B1]"
                  }`}
                >
                  <div className="text-base mb-0.5">{m.icon}</div>
                  {m.label}
                </button>
              ))}
            </div>

            {/* Transfer Bank */}
            {method === "bank" && (
              <div>
                <p className="text-xs text-gray-500 mb-3">Pilih bank tujuan:</p>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {BANKS.map((b) => (
                    <button
                      key={b.name}
                      onClick={() => setBank(b.name)}
                      className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${
                        bank === b.name ? "border-[#D8A7B1] bg-[#F5E6DA]/40" : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div
                        className="w-12 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                        style={{ backgroundColor: b.bg }}
                      >
                        {b.name}
                      </div>
                      <span className="text-sm font-medium text-[#2C2C2C]">{b.name}</span>
                      {bank === b.name && <CheckCircle size={15} className="text-[#D8A7B1] ml-auto" />}
                    </button>
                  ))}
                </div>
                <div className="bg-[#F5E6DA]/40 rounded-xl p-4 mb-3">
                  <p className="text-xs text-gray-500 mb-1">Nomor Virtual Account {selBank.name}</p>
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-mono text-lg font-bold text-[#2C2C2C] tracking-wider">{selBank.va}</p>
                    <button className="text-xs text-[#D8A7B1] font-medium hover:underline px-2 py-1 border border-[#D8A7B1]/30 rounded-lg">
                      Salin
                    </button>
                  </div>
                  <p className="text-xs text-gray-400">
                    Bayar sebelum{" "}
                    <span className="text-amber-600 font-medium">22 Jun 2025, 23:59</span>
                  </p>
                </div>
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
                  <p className="text-xs text-amber-700 flex items-start gap-2">
                    <span className="flex-shrink-0">⚠️</span>
                    <span>
                      Nominal transfer harus <strong>tepat sama</strong> dengan total tagihan termasuk
                      biaya admin. Pembayaran tidak sesuai tidak akan diproses otomatis.
                    </span>
                  </p>
                </div>
              </div>
            )}

            {/* QRIS */}
            {method === "qris" && (
              <div className="text-center">
                <p className="text-sm text-gray-500 mb-5">
                  Scan dengan aplikasi e-wallet atau mobile banking manapun
                </p>
                <div className="w-52 h-52 mx-auto bg-white border-4 border-[#2C2C2C] rounded-2xl p-4 mb-4 relative">
                  <div
                    className="w-full h-full grid gap-0.5"
                    style={{ gridTemplateColumns: "repeat(8, 1fr)" }}
                  >
                    {QR_BITS.map((bit, i) => (
                      <div
                        key={i}
                        className={`rounded-[1px] ${bit === 1 ? "bg-[#2C2C2C]" : "bg-white"}`}
                      />
                    ))}
                  </div>
                  {/* QR corner markers */}
                  <div className="absolute top-2 left-2 w-8 h-8 border-4 border-[#2C2C2C] rounded-sm" />
                  <div className="absolute top-2 right-2 w-8 h-8 border-4 border-[#2C2C2C] rounded-sm" />
                  <div className="absolute bottom-2 left-2 w-8 h-8 border-4 border-[#2C2C2C] rounded-sm" />
                </div>
                <p className="font-medium text-[#2C2C2C] text-sm mb-1">
                  BeautyLink · {order.id}
                </p>
                <p className="text-xs text-gray-400 mb-5">
                  Berlaku selama{" "}
                  <span className="font-mono font-bold text-amber-600">14:59</span> menit
                </p>
                <div className="grid grid-cols-3 gap-2 text-xs text-gray-500">
                  {["GoPay", "OVO", "Dana", "ShopeePay", "BCA Mobile", "M-Mandiri"].map((app) => (
                    <div key={app} className="bg-gray-50 rounded-lg py-2 border border-gray-100 text-center">
                      {app}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* E-Wallet */}
            {method === "ewallet" && (
              <div>
                <p className="text-xs text-gray-500 mb-3">Pilih e-wallet:</p>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {WALLETS.map((w) => (
                    <button
                      key={w.name}
                      onClick={() => setWallet(w.name)}
                      className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${
                        wallet === w.name ? "border-[#D8A7B1] bg-[#F5E6DA]/40" : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                        style={{ backgroundColor: w.bg }}
                      >
                        {w.letter}
                      </div>
                      <span className="text-sm font-medium text-[#2C2C2C]">{w.name}</span>
                      {wallet === w.name && <CheckCircle size={15} className="text-[#D8A7B1] ml-auto" />}
                    </button>
                  ))}
                </div>
                <div className="bg-[#F5E6DA]/40 rounded-xl p-4">
                  <p className="text-xs text-gray-500 mb-1">Transfer ke akun {selWallet.name}</p>
                  <p className="font-mono text-lg font-bold text-[#2C2C2C] mb-0.5">
                    +62 812-3456-7890
                  </p>
                  <p className="text-xs text-gray-400 mb-3">Atas nama: BeautyLink Indonesia</p>
                  <button
                    className="w-full py-3 rounded-xl text-white text-sm font-semibold transition-opacity hover:opacity-90"
                    style={{ backgroundColor: selWallet.bg }}
                  >
                    Buka Aplikasi {selWallet.name}
                  </button>
                </div>
              </div>
            )}

            {/* Kartu Kredit */}
            {method === "cc" && (
              <div className="space-y-4">
                <div
                  className="rounded-2xl p-5 text-white relative overflow-hidden"
                  style={{ background: "linear-gradient(135deg, #D8A7B1 0%, #8C6A5D 100%)" }}
                >
                  <p className="text-xs opacity-70 mb-5">Nomor Kartu</p>
                  <p className="font-mono text-2xl tracking-widest mb-6">•••• •••• •••• ••••</p>
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-xs opacity-70">Nama Pemegang</p>
                      <p className="text-sm font-semibold tracking-wide">NAMA ANDA</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs opacity-70">Berlaku s/d</p>
                      <p className="text-sm font-semibold">MM / YY</p>
                    </div>
                    <div className="w-10 h-7 bg-white/30 rounded flex items-center justify-center text-xs font-bold">
                      VISA
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1.5">Nomor Kartu</label>
                  <input
                    type="text"
                    placeholder="1234 5678 9012 3456"
                    maxLength={19}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm font-mono focus:border-[#D8A7B1] outline-none tracking-wider"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1.5">Nama Pemegang Kartu</label>
                    <input
                      type="text"
                      placeholder="Sesuai kartu"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:border-[#D8A7B1] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1.5">Berlaku s/d</label>
                    <input
                      type="text"
                      placeholder="MM / YY"
                      maxLength={7}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:border-[#D8A7B1] outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1.5">CVV / CVC</label>
                  <div className="flex gap-3 items-center">
                    <input
                      type="password"
                      placeholder="•••"
                      maxLength={4}
                      className="w-28 border border-gray-200 rounded-xl px-4 py-3 text-sm font-mono focus:border-[#D8A7B1] outline-none"
                    />
                    <p className="text-xs text-gray-400 flex-1">
                      3 digit di balik kartu (Visa/MC) atau 4 digit depan (Amex)
                    </p>
                  </div>
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="accent-[#D8A7B1]" />
                  <span className="text-xs text-gray-600">
                    Simpan kartu ini untuk pembayaran berikutnya
                  </span>
                </label>
              </div>
            )}
          </div>

          {/* 3. Kode Promo */}
          <div className="bg-white rounded-2xl border border-[#F5E6DA] p-5">
            <h2 className="font-medium text-[#2C2C2C] mb-3 flex items-center gap-2">
              <span className="w-6 h-6 bg-[#D8A7B1] text-white rounded-full flex items-center justify-center text-xs font-bold">3</span>
              Kode Promo / Voucher
            </h2>
            <div className="flex gap-2">
              <input
                value={promo}
                onChange={(e) => {
                  setPromo(e.target.value.toUpperCase());
                  setPromoError("");
                }}
                placeholder="Contoh: BEAUTY10"
                className={`flex-1 border rounded-xl px-4 py-3 text-sm uppercase font-mono focus:outline-none transition-colors ${
                  promoApplied
                    ? "border-emerald-400 bg-emerald-50"
                    : promoError
                    ? "border-red-300 bg-red-50"
                    : "border-gray-200 focus:border-[#D8A7B1]"
                }`}
              />
              <button
                onClick={applyPromo}
                className="px-5 py-3 bg-[#8C6A5D] text-white text-sm font-medium rounded-xl hover:bg-[#7A5B4F] transition-colors"
              >
                Terapkan
              </button>
            </div>
            {promoApplied && (
              <p className="text-xs text-emerald-600 mt-2 flex items-center gap-1">
                <CheckCircle size={12} />
                Promo BEAUTY10 berhasil! Hemat 10% = Rp {discount}rb
              </p>
            )}
            {promoError && <p className="text-xs text-red-500 mt-2">{promoError}</p>}
            <p className="text-xs text-gray-400 mt-2">
              Coba kode:{" "}
              <span className="font-mono font-medium text-[#8C6A5D]">BEAUTY10</span> untuk
              diskon 10%
            </p>
          </div>
        </div>

        {/* ── Kolom Kanan ── */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-[#F5E6DA] p-5 sticky top-28">
            <h2 className="font-medium text-[#2C2C2C] mb-4">Rincian Pembayaran</h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>{order.service}</span>
                <span className="font-medium text-[#2C2C2C]">Rp {price}rb</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span className="flex items-center gap-1">
                  Biaya Admin
                  <span className="text-[10px] bg-gray-100 px-1.5 py-0.5 rounded text-gray-400">
                    5%
                  </span>
                </span>
                <span className="font-medium text-[#2C2C2C]">Rp {adminFee}rb</span>
              </div>
              {promoApplied && (
                <div className="flex justify-between text-emerald-600">
                  <span>Diskon BEAUTY10</span>
                  <span className="font-medium">−Rp {discount}rb</span>
                </div>
              )}
              <div className="border-t border-[#F5E6DA] pt-3 flex justify-between items-baseline">
                <span className="font-bold text-[#2C2C2C]">Total</span>
                <span className="font-display text-2xl font-bold text-[#D8A7B1]">
                  Rp {total}rb
                </span>
              </div>
            </div>

            {/* Timer */}
            <div className="mt-4 flex items-center gap-3 p-3 bg-amber-50 rounded-xl border border-amber-200">
              <Clock size={18} className="text-amber-500 flex-shrink-0" />
              <div>
                <p className="text-xs text-amber-700 font-medium">Selesaikan dalam</p>
                <p className="font-mono font-bold text-amber-600 text-xl leading-tight">14:59</p>
              </div>
            </div>

            <button
              onClick={() => setSuccess(true)}
              className="w-full mt-4 bg-[#D8A7B1] hover:bg-[#C99AA4] text-white py-4 rounded-xl font-bold text-base transition-all shadow-md hover:shadow-lg active:scale-[0.98]"
            >
              Bayar Sekarang — Rp {total}rb
            </button>

            <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-gray-400">
              <Shield size={12} />
              <span>Dijamin aman · SSL 256-bit</span>
            </div>

            <div className="mt-3 flex items-center justify-center gap-1.5 flex-wrap">
              {["VISA", "MSTR", "QRIS", "GoPay", "OVO", "Dana"].map((brand) => (
                <span
                  key={brand}
                  className="text-[10px] text-gray-400 border border-gray-200 px-1.5 py-0.5 rounded"
                >
                  {brand}
                </span>
              ))}
            </div>
          </div>

          {/* Kebijakan */}
          <div className="bg-[#F5E6DA]/40 rounded-2xl p-4">
            <h3 className="text-xs font-semibold text-[#2C2C2C] mb-3">Kebijakan Pembayaran</h3>
            <ul className="space-y-2 text-xs text-gray-600">
              {[
                "Pembatalan gratis hingga 24 jam sebelum jadwal",
                "Uang kembali 100% jika profesional membatalkan",
                "Dana aman disimpan hingga layanan selesai",
                "Proses refund 1–3 hari kerja",
              ].map((item) => (
                <li key={item} className="flex items-start gap-1.5">
                  <CheckCircle size={11} className="text-[#D8A7B1] flex-shrink-0 mt-0.5" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── APP ROOT ────────────────────────────────────────────────────────────────

export default function App() {
  const [page, setPage] = useState<Page>("landing");
  const [, setUserRole] = useState<UserRole>(null);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [selectedProId, setSelectedProId] = useState<number>(1);
  const [buyerOrders, setBuyerOrders] = useState<BuyerOrder[]>(INIT_BUYER_ORDERS);
  const [sellerOrders, setSellerOrders] = useState<SellerOrder[]>(INIT_SELLER_ORDERS);
  const [sellerServices, setSellerServices] = useState<SellerService[]>(INIT_SELLER_SERVICES);

  const go = (p: Page) => { window.scrollTo(0, 0); setPage(p); };

  const onLogin = (role: UserRole, user: AppUser) => { setUserRole(role); setCurrentUser(user); };
  const logout = () => { setUserRole(null); setCurrentUser(null); go("landing"); };

  const viewPro = (id: number) => { setSelectedProId(id); go("buyer-pro-profile"); };
  const viewOrder = (id: string) => { setSelectedOrderId(id); go("buyer-order-detail"); };
  const goPayment = (id: string) => { setSelectedOrderId(id); go("buyer-payment"); };

  const addBuyerOrder = (o: BuyerOrder) => setBuyerOrders((prev) => [o, ...prev]);
  const cancelBuyerOrder = (id: string) =>
    setBuyerOrders((prev) => prev.map((o) => o.id === id ? { ...o, status: "dibatalkan" as OrderStatus } : o));

  const updateSellerOrderStatus = (id: string, status: OrderStatus) =>
    setSellerOrders((prev) => prev.map((o) => o.id === id ? { ...o, status } : o));

  const toggleService = (id: number) =>
    setSellerServices((prev) => prev.map((s) => s.id === id ? { ...s, active: !s.active } : s));
  const removeService = (id: number) => setSellerServices((prev) => prev.filter((s) => s.id !== id));
  const addService = (s: SellerService) => setSellerServices((prev) => [...prev, s]);

  // Public / auth pages
  if (page === "landing") return <Landing go={go} />;
  if (page === "login") return <Login go={go} onLogin={onLogin} />;
  if (page === "register") return <Register go={go} />;

  // Buyer pages
  if (page.startsWith("buyer-")) {
    const detailOrder = buyerOrders.find((o) => o.id === selectedOrderId);
    return (
      <BuyerLayout page={page} go={go} user={currentUser} logout={logout}>
        {page === "buyer-home" && <BuyerHome go={go} viewPro={viewPro} />}
        {page === "buyer-catalog" && <BuyerCatalog viewPro={viewPro} go={go} />}
        {page === "buyer-pro-profile" && <BuyerProProfile proId={selectedProId} go={go} />}
        {page === "buyer-booking" && <BuyerBooking proId={selectedProId} go={go} addOrder={addBuyerOrder} goPayment={goPayment} />}
        {page === "buyer-payment" && <BuyerPayment order={buyerOrders.find((o) => o.id === selectedOrderId)} go={go} />}
        {page === "buyer-orders" && <BuyerOrders orders={buyerOrders} viewOrder={viewOrder} />}
        {page === "buyer-order-detail" && <BuyerOrderDetail order={detailOrder} go={go} cancelOrder={cancelBuyerOrder} />}
        {page === "buyer-messages" && <ChatView self="buyer" />}
        {page === "buyer-account" && <BuyerAccount user={currentUser} go={go} logout={logout} />}
      </BuyerLayout>
    );
  }

  // Seller pages
  return (
    <SellerLayout page={page} go={go} user={currentUser} logout={logout}>
      {page === "seller-dashboard" && <SellerDashboard user={currentUser} orders={sellerOrders} updateStatus={updateSellerOrderStatus} go={go} />}
      {page === "seller-orders" && <SellerOrders orders={sellerOrders} updateStatus={updateSellerOrderStatus} go={go} />}
      {page === "seller-services" && <SellerServices services={sellerServices} toggle={toggleService} remove={removeService} add={addService} go={go} />}
      {page === "seller-portfolio" && <SellerPortfolio go={go} />}
      {page === "seller-analytics" && <SellerAnalytics services={sellerServices} go={go} />}
      {page === "seller-messages" && <ChatView self="seller" />}
      {page === "seller-profile" && <SellerProfile user={currentUser} go={go} />}
      {page === "seller-settings" && <SellerSettings logout={logout} go={go} />}
      {page === "seller-history" && <SellerHistory orders={sellerOrders} go={go} />}
    </SellerLayout>
  );
}
