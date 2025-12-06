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

### ⚠️ Önemli Not
**Her iki cihazın da aynı Wi-Fi ağında olması gerekir!**

Sunucuyu başlattığınızda terminalde gösterilen IP adresini not alın:
```
📱 Mobil cihazınızdan erişmek için:
   http://192.168.1.100:3000
```

### Oyun Oluşturma (Bilgisayardan)

1. Bilgisayarda tarayıcıyı açın: `http://localhost:3000`
2. Ana menüde "Oyun Oluştur" butonuna tıklayın
3. Ekranda bir QR kod görünecek
4. Arkadaşınızın telefonla bu QR kodu taratmasını bekleyin

### Oyuna Katılma (Telefondan)

**Otomatik (QR Kod ile):**
1. Telefonunuzda tarayıcıyı açın
2. Terminalde gösterilen IP adresine gidin (örn: `http://192.168.1.100:3000`)
3. "QR Kod Tara" butonuna tıklayın
4. Kamera izni verin
5. Bilgisayar ekranındaki QR kodu taratın
6. Otomatik olarak oyuna katılacaksınız

**Manuel:**
1. Telefonunuzda tarayıcıyı açın
2. Terminalde gösterilen IP adresine gidin (örn: `http://192.168.1.100:3000`)
3. URL'e oyun ID'sini ekleyin: `http://192.168.1.100:3000?game=ABC123`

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

## 🔧 Sorun Giderme

### Telefon bağlanamıyor
- Her iki cihazın da **aynı Wi-Fi ağında** olduğundan emin olun
- Bilgisayarınızın güvenlik duvarını kontrol edin (port 3000'e izin verin)
- Telefondan doğru IP adresine gittiğinizden emin olun (terminalde gösteriliyor)

### QR kod okumada sorun
- Tarayıcı kamera iznini verdiğinizden emin olun
- Işıklı bir ortamda olduğunuzdan emin olun
- QR kodu düzgün çerçeve içine alın

### Güvenlik Duvarı Ayarları (Windows)
Eğer telefon bağlanamıyorsa:
```bash
# PowerShell'de (Yönetici olarak çalıştırın)
New-NetFirewallRule -DisplayName "Node Server" -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow
```

## 🔒 Güvenlik Notları

- Sadece güvendiğiniz Wi-Fi ağlarında kullanın
- Üretim ortamında HTTPS kullanın (QR kod tarama bazı tarayıcılarda gerektirir)
- WebSocket bağlantılarını güvenli hale getirin (WSS)
- Uygun CORS ayarları yapın

## 📝 Lisans

ISC

## 🤝 Katkıda Bulunma

Pull request'ler kabul edilir. Büyük değişiklikler için lütfen önce bir issue açın.

## 📧 İletişim

Sorularınız için issue açabilirsiniz.
