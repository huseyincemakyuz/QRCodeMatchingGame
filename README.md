# 🎮 QR Kod Eşleştirme Oyunu

QR koduyla eşleşebilen karşılıklı kart eşleştirme oyunu. İki oyuncu QR kod tarayarak birbirine bağlanır ve gerçek zamanlı olarak kart eşleştirme oyunu oynar.

## 🎯 Özellikler

- **QR Kod ile Eşleşme**: Bir oyuncu oyun oluşturur ve QR kod üretir, diğer oyuncu bu kodu tarayarak oyuna katılır
- **Gerçek Zamanlı Oyun**: WebSocket teknolojisi ile anlık iletişim
- **Mobil Uyumlu**: Responsive tasarım sayesinde tüm cihazlarda çalışır
- **Kart Eşleştirme Oyunu**: 12 kart (6 çift) ile klasik hafıza oyunu
- **Skor Takibi**: Her oyuncunun skorunu takip eder
- **Sıra Göstergesi**: Hangi oyuncunun sırada olduğunu gösterir

## 🚀 Kurulum

### Gereksinimler

- Node.js (v14 veya üzeri)
- npm veya yarn

### Adımlar

1. Projeyi klonlayın:
```bash
git clone <repo-url>
cd deneme
```

2. Bağımlılıkları yükleyin:
```bash
npm install
```

3. Sunucuyu başlatın:
```bash
npm start
```

Geliştirme modu için (otomatik yeniden başlatma):
```bash
npm run dev
```

4. Tarayıcınızda açın:
```
http://localhost:3000
```

## 📱 Kullanım

### Oyun Oluşturma

1. Ana menüde "Oyun Oluştur" butonuna tıklayın
2. Ekranda bir QR kod görünecek
3. Arkadaşınızın bu QR kodu taratmasını bekleyin

### Oyuna Katılma

1. Ana menüde "QR Kod Tara" butonuna tıklayın
2. Kamera izni verin
3. Diğer oyuncunun QR kodunu kameranıza gösterin
4. Otomatik olarak oyuna katılacaksınız

### Oyun Kuralları

- Oyun 12 karttan oluşur (6 çift)
- Sırayla iki kart açarsınız
- Kartlar eşleşirse puan kazanırsınız ve tekrar oynama hakkı elde edersiniz
- Kartlar eşleşmezse sıra diğer oyuncuya geçer
- Tüm çiftler bulunduğunda en yüksek skora sahip oyuncu kazanır

## 🛠️ Teknolojiler

- **Frontend**:
  - HTML5
  - CSS3 (Modern gradients, animations)
  - JavaScript (Vanilla)
  - QRCode.js (QR kod oluşturma)
  - html5-qrcode (QR kod tarama)

- **Backend**:
  - Node.js
  - Express.js
  - WebSocket (ws)
  - UUID

## 📁 Proje Yapısı

```
deneme/
├── public/
│   ├── index.html      # Ana HTML dosyası
│   ├── style.css       # CSS stilleri
│   └── app.js          # Frontend JavaScript
├── server.js           # WebSocket sunucusu
├── package.json        # Proje bağımlılıkları
└── README.md          # Dokümantasyon
```

## 🎮 Oyun Akışı

1. **Oyun Oluşturma**:
   - İlk oyuncu oyun oluşturur
   - Benzersiz bir oyun ID'si ve QR kod üretilir
   - Sunucu oyun durumunu saklar

2. **Eşleşme**:
   - İkinci oyuncu QR kodu tarar
   - Oyun ID'si URL'den çözümlenir
   - WebSocket üzerinden sunucuya bağlanılır

3. **Oyun**:
   - WebSocket üzerinden gerçek zamanlı iletişim
   - Her hamle tüm oyunculara anında yansır
   - Oyun durumu senkronize tutulur

4. **Oyun Sonu**:
   - Tüm çiftler bulunduğunda oyun biter
   - Kazanan belirlenir
   - Oyuncular ana menüye dönebilir

## 🌐 Port Yapılandırması

Varsayılan port: `3000`

Farklı bir port kullanmak için:
```bash
PORT=8080 npm start
```

## 🔒 Güvenlik Notları

- Üretim ortamında HTTPS kullanın (QR kod tarama için gerekli)
- WebSocket bağlantılarını güvenli hale getirin (WSS)
- Uygun CORS ayarları yapın

## 📝 Lisans

ISC

## 🤝 Katkıda Bulunma

Pull request'ler kabul edilir. Büyük değişiklikler için lütfen önce bir issue açın.

## 📧 İletişim

Sorularınız için issue açabilirsiniz.
