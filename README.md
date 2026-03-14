# 🐾 Tamagotchi Pro — Dijital Evcil Hayvan Uygulaması

> React Native & Expo ile geliştirilmiş, modern oyunlaştırma dinamikleri barındıran mobil Tamagotchi uygulaması.

---

## 📺 Tanıtım Videosu

[![Tanıtım Videosu](https://img.shields.io/badge/▶%20YouTube-Tanıtım%20Videosunu%20İzle-red?style=for-the-badge&logo=youtube)](https://www.youtube.com/shorts/r6B7UR2YoBs)

---

## 📲 APK İndir (Android)

[![APK İndir](https://img.shields.io/badge/📦%20APK-İndir-green?style=for-the-badge)](https://expo.dev/accounts/iwellike/projects/tamagotchi-app/builds/c973c5ea-2c57-4325-adff-0da438616af2)

> ⚠️ **Not:** Bu proje iPhone üzerinde geliştirildiğinden APK doğrudan Expo EAS Build servisi üzerinden oluşturulmuştur. iOS cihazlarda Expo Go uygulaması ile çalıştırılabilir.

---

## 🎯 Projenin Amacı

Bu proje, **React Native Workshop** dersi kapsamında geliştirilmiştir. Klasik Tamagotchi deneyimini modern mobil oyunlaştırma mekanikleriyle birleştirerek evcil hayvan bakımını eğlenceli ve bağımlılık yapıcı hale getirmek amaçlanmıştır.

---

## ✨ Oyunlaştırma Özellikleri

### 🌟 7 Aşamalı Evrim Sistemi
| Aşama | İsim | Gerekli XP |
|-------|------|------------|
| 🥚 | Yumurta | 0 XP |
| 🐣 | Bebek | 30 XP |
| 🐱 | Yavrukedi | 100 XP |
| 😺 | Genç Kedi | 250 XP |
| 🐈 | Yetişkin | 500 XP |
| 🐈‍⬛ | Usta Kedi | 900 XP |
| 🦁 | Efsane 👑 | 1500 XP |

### 📊 4 İstatistik Barı
- 🍖 **Tokluk** — Besleme ile dolar, zamanla azalır
- 💛 **Mutluluk** — Oynama ile artar, ihmal edilince düşer
- ⚡ **Enerji** — Uyku ile yenilenir, aktivitelerle azalır
- 🛁 **Temizlik** — Banyo ile artar, zamanla azalır

### 🏆 16 Başarım (Achievement) Sistemi
Her başarım XP ödülü verir ve ekranda toast bildirimi gösterir:

| Başarım | Açıklama | XP Ödülü |
|---------|----------|----------|
| 🍖 Aşçı Çırak | İlk besleme | +20 XP |
| 🎮 Oyun Başladı | İlk oyun | +20 XP |
| 🛁 Temizlik Sevgisi | İlk banyo | +20 XP |
| 🍗 Şef | 10 kez besleme | +50 XP |
| 🍳 Michelin Yıldızı | 50 kez besleme | +150 XP |
| 🕹️ Oyuncu | 10 kez oyun | +50 XP |
| 🎯 Pro Gamer | 50 kez oyun | +150 XP |
| ⏰ Hayatta Kalan | 100 tik geçirme | +100 XP |
| 🎂 Asırlık | 500 tik hayatta kalma | +300 XP |
| 😍 Mutlu Yuva | 10 tik üst üste mutlu | +80 XP |
| 💯 Mükemmel | Tüm statlar 90+ | +200 XP |
| ⭐ Büyüme | Evre 3'e evrimleşme | +100 XP |
| 👑 Efsane | Maksimum evrim | +500 XP |
| 💰 Zengin | 100 coin toplama | +60 XP |
| 🛍️ Alışveriş Gurusu | İlk alışveriş | +30 XP |
| 🏅 Mini Oyun Şampiyonu | Mini oyunu kazanma | +50 XP |

### 🛒 9 Ürünlü Mağaza Sistemi
- 🍣 Premium Mama · 🎂 Doğum Günü Pastası
- ⚽ Oyun Topu · ✨ Işıltılı Oyuncak
- ⚡ Enerji İçeceği · 🫧 Köpüklü Banyo
- 🌟 XP Boost · 🧲 Coin Mıknatısı · 💊 İlaç

### 🪙 Coin Ekonomisi
- Her aksiyondan coin kazan
- Mağazada harca, evcil hayvanına özel ürünler al

### 🎲 Mini Oyun
- Sayı tahmin oyunu (1-10 arası, 3 hak)
- Kazanınca **+30 XP** ve **+10 🪙 Coin**

### 🤒 Hastalık Sistemi
- Temizlik düşükse hastalanabilir
- İlaçla veya banyo ile tedavi et

### 🌅 Gece/Gündüz Döngüsü
- Gerçek saate göre bonus değişir
- Sabah 🌅 Tokluk · Öğlen ☀️ Mutluluk · Akşam 🌆 Enerji · Gece 🌙 Uyku

### 💾 Kalıcı Kayıt
- `AsyncStorage` ile otomatik kayıt
- Uygulamayı kapatsan bile veriler korunur

---

## 🚀 Nasıl Çalıştırılır?

### Gereksinimler
- [Node.js](https://nodejs.org/) v18+
- [Expo Go](https://expo.dev/client) uygulaması (iPhone veya Android)
- Git

### Adım 1 — Repoyu Klonla
```bash
git clone https://github.com/iwellike/tamagotchi-app.git
cd tamagotchi-app
```

### Adım 2 — Bağımlılıkları Yükle
```bash
npm install
```

### Adım 3 — Uygulamayı Başlat
```bash
npx expo start --tunnel
```

### Adım 4 — Telefonda Aç
1. Telefona **Expo Go** uygulamasını indir
2. Terminalde çıkan **QR kodu** Expo Go ile tara
3. Uygulama otomatik yüklenir ✅

> 💡 Bilgisayar ve telefon aynı Wi-Fi'deyse `--tunnel` olmadan da çalışır:
> ```bash
> npx expo start
> ```

---

## 📦 Kullanılan Teknolojiler

| Teknoloji | Versiyon |
|-----------|----------|
| Expo | 54 |
| React | 19.1.0 |
| React Native | 0.81.5 |
| AsyncStorage | 2.2.0 |
| expo-status-bar | ~3.0.9 |

---

## 📁 Proje Yapısı

```
tamagotchi-app/
├── App.js              ← Ana uygulama (tüm oyun mantığı)
├── app.json            ← Expo konfigürasyonu
├── package.json        ← Bağımlılıklar
├── assets/             ← İkonlar ve görseller
└── README.md           ← Bu dosya
```

---

## 👩‍💻 Geliştirici

**Melike Tıkır** — React Native Workshop 2026

---

## 📄 Lisans

Bu proje eğitim amaçlı geliştirilmiştir.
