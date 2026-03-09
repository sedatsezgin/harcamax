# HarcamaX PWA - Kurulum Rehberi

## 📱 Telefonuna Uygulama Olarak Yükle

### Adım 1: GitHub'a Yükle

1. **github.com**'a git, hesap aç (yoksa)
2. Sağ üstte **"+"** → **"New repository"**
3. Repository name: `harcamax`
4. **Public** seç
5. **"Create repository"** tıkla
6. **"uploading an existing file"** linkine tıkla
7. Bu klasördeki **tüm dosyaları** sürükle-bırak:
   - `index.html`
   - `app.js`
   - `sw.js`
   - `manifest.json`
   - `icon-192.png`
   - `icon-512.png`
8. **"Commit changes"** tıkla

---

### Adım 2: Vercel'e Deploy Et

1. **vercel.com**'a git
2. **"Sign up with GitHub"** ile giriş yap
3. **"Add New Project"** tıkla
4. `harcamax` reposunu seç → **"Import"**
5. Hiçbir ayarı değiştirme → **"Deploy"** tıkla
6. 1 dakika bekle → Sana bir link verir:
   `harcamax-xxx.vercel.app` ✅

---

### Adım 3: Telefona Ana Ekrana Ekle

1. Android telefonunda **Chrome**'u aç
2. Vercel'in verdiği linke git
3. Sağ üstte **⋮ (3 nokta)** menüsüne bas
4. **"Ana ekrana ekle"** seç
5. İsim: `HarcamaX` → **"Ekle"**

🎉 Artık ana ekranda uygulama simgesi var!

---

## 🔒 Gizlilik

Tüm veriler **sadece telefonunda** saklanır (localStorage).
Hiçbir sunucuya gönderilmez. Vercel sadece uygulama kodunu barındırır.

---

## ✨ Özellikler

- 📊 Dashboard - Genel özet ve grafikler
- 💳 Harcama listesi - Filtrele ve sil
- ➕ Harcama ekle - Hızlı kayıt
- 🎯 Bütçe yönetimi - Kategori limitleri
- 💾 Otomatik kayıt - Kapattıktan sonra da veriler durur
- 📴 Çevrimdışı çalışır
