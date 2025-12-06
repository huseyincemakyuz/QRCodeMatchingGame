// WebSocket bağlantısı
let ws = null;
let gameId = null;
let playerId = null;
let playerNumber = null;
let gameState = null;
let html5QrCode = null;
let selectedCards = [];
let canClick = false;

// Oyun emojileri
const EMOJIS = ['🍎', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🍒', '🥝', '🍑', '🥭', '🍍'];

// WebSocket sunucusuna bağlan
function connectWebSocket() {
    return new Promise((resolve, reject) => {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = `${protocol}//${window.location.host}`;

        ws = new WebSocket(wsUrl);

        ws.onopen = () => {
            console.log('WebSocket bağlantısı kuruldu');
            resolve();
        };

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            handleMessage(data);
        };

        ws.onerror = (error) => {
            console.error('WebSocket hatası:', error);
            reject(error);
        };

        ws.onclose = () => {
            console.log('WebSocket bağlantısı kapandı');
            // Bağlantı kesilirse ana menüye dön
            setTimeout(() => {
                if (!ws || ws.readyState === WebSocket.CLOSED) {
                    alert('Sunucu bağlantısı kesildi');
                    backToMenu();
                }
            }, 1000);
        };
    });
}

// Mesajları işle
function handleMessage(data) {
    switch(data.type) {
        case 'gameCreated':
            gameId = data.gameId;
            playerId = data.playerId;
            playerNumber = 1;
            showCreateScreen();
            break;

        case 'gameJoined':
            gameId = data.gameId;
            playerId = data.playerId;
            playerNumber = 2;
            gameState = data.gameState;
            startGame();
            break;

        case 'playerJoined':
            gameState = data.gameState;
            startGame();
            break;

        case 'gameState':
            gameState = data.gameState;
            updateGameBoard();
            break;

        case 'cardFlipped':
            handleCardFlipped(data);
            break;

        case 'gameOver':
            showGameOver(data.gameState);
            break;

        case 'playerLeft':
            alert('Diğer oyuncu oyundan ayrıldı');
            backToMenu();
            break;

        case 'error':
            alert(data.message);
            break;
    }
}

// Oyun oluştur
async function createGame() {
    if (!ws || ws.readyState !== WebSocket.OPEN) {
        try {
            await connectWebSocket();
            ws.send(JSON.stringify({ type: 'createGame' }));
        } catch (error) {
            console.error('Bağlantı hatası:', error);
            alert('Sunucuya bağlanılamadı. Lütfen internet bağlantınızı kontrol edin.');
        }
    } else {
        ws.send(JSON.stringify({ type: 'createGame' }));
    }
}

// Oyun oluşturma ekranını göster
async function showCreateScreen() {
    showScreen('create-screen');

    // Sunucu URL'ini belirle
    let serverUrl = window.location.origin;

    // Eğer localhost veya yerel IP ise, API'den gerçek IP'yi al
    if (window.location.hostname === 'localhost' || window.location.hostname.startsWith('192.168') || window.location.hostname.startsWith('10.')) {
        try {
            const response = await fetch('/api/server-info');
            const serverInfo = await response.json();
            serverUrl = serverInfo.url;
        } catch (error) {
            console.error('Sunucu bilgisi alınamadı, mevcut URL kullanılıyor:', error);
        }
    }
    // qresoyun.com veya diğer domain'ler için window.location.origin kullan

    // QR kod oluştur
    const qrContainer = document.getElementById('qr-container');
    qrContainer.innerHTML = '';

    const gameUrl = `${serverUrl}?game=${gameId}`;
    new QRCode(qrContainer, {
        text: gameUrl,
        width: 256,
        height: 256,
        colorDark: '#000000',
        colorLight: '#ffffff',
    });

    document.getElementById('game-id-display').textContent = gameId;
}

// QR tarayıcıyı göster
function showScanner() {
    showScreen('scanner-screen');

    const scannerContainer = document.getElementById('scanner-container');
    scannerContainer.innerHTML = '<div id="reader"></div>';

    html5QrCode = new Html5Qrcode("reader");

    html5QrCode.start(
        { facingMode: "environment" },
        {
            fps: 10,
            qrbox: { width: 250, height: 250 }
        },
        (decodedText) => {
            // QR kod okundu
            stopScanner();

            // URL'den oyun ID'sini al
            const url = new URL(decodedText);
            const gameIdFromQr = url.searchParams.get('game');

            if (gameIdFromQr) {
                joinGame(gameIdFromQr);
            } else {
                alert('Geçersiz QR kod');
                backToMenu();
            }
        },
        (error) => {
            // Hata yoksay (sürekli tarama)
        }
    ).catch((err) => {
        console.error('Kamera başlatma hatası:', err);
        alert('Kamera erişimi reddedildi veya kullanılamıyor');
        backToMenu();
    });
}

// QR tarayıcıyı durdur
function stopScanner() {
    if (html5QrCode) {
        html5QrCode.stop().then(() => {
            html5QrCode = null;
        }).catch((err) => {
            console.error('Tarayıcı durdurma hatası:', err);
        });
    }
    backToMenu();
}

// Oyuna katıl
async function joinGame(gameIdToJoin) {
    if (!ws || ws.readyState !== WebSocket.OPEN) {
        try {
            await connectWebSocket();
            ws.send(JSON.stringify({
                type: 'joinGame',
                gameId: gameIdToJoin
            }));
        } catch (error) {
            console.error('Bağlantı hatası:', error);
            alert('Sunucuya bağlanılamadı. Lütfen internet bağlantınızı kontrol edin.');
            backToMenu();
        }
    } else {
        ws.send(JSON.stringify({
            type: 'joinGame',
            gameId: gameIdToJoin
        }));
    }
}

// Oyunu başlat
function startGame() {
    showScreen('game-screen');
    renderGameBoard();
    updateGameBoard();
}

// Oyun tahtasını oluştur
function renderGameBoard() {
    const gameBoard = document.getElementById('game-board');
    gameBoard.innerHTML = '';

    // 12 kart (6 çift)
    for (let i = 0; i < 12; i++) {
        const card = document.createElement('div');
        card.className = 'card';
        card.dataset.index = i;
        card.onclick = () => flipCard(i);

        card.innerHTML = `
            <div class="card-back">🎴</div>
            <div class="card-face" id="card-face-${i}"></div>
        `;

        gameBoard.appendChild(card);
    }
}

// Oyun tahtasını güncelle
function updateGameBoard() {
    if (!gameState) return;

    // Oyuncu bilgilerini güncelle
    document.getElementById('player1-name').textContent = 'Oyuncu 1';
    document.getElementById('player1-score').textContent = gameState.scores[0];
    document.getElementById('player2-name').textContent = 'Oyuncu 2';
    document.getElementById('player2-score').textContent = gameState.scores[1];

    // Sıra göstergesi
    const currentTurnName = gameState.currentTurn === 1 ? 'Oyuncu 1' : 'Oyuncu 2';
    document.getElementById('current-turn').textContent = currentTurnName;

    // Aktif oyuncuyu vurgula
    document.querySelector('.player-1').classList.toggle('active', gameState.currentTurn === 1);
    document.querySelector('.player-2').classList.toggle('active', gameState.currentTurn === 2);

    // Kartları güncelle
    gameState.cards.forEach((card, index) => {
        const cardElement = document.querySelector(`[data-index="${index}"]`);
        const cardFace = document.getElementById(`card-face-${index}`);

        if (cardFace) {
            cardFace.textContent = EMOJIS[card.value];
        }

        if (card.matched) {
            cardElement.classList.add('matched', 'flipped');
        } else if (card.flipped) {
            cardElement.classList.add('flipped');
        } else {
            cardElement.classList.remove('flipped');
        }
    });

    // Kendi sıranızsa kartlara tıklayabilirsiniz
    canClick = gameState.currentTurn === playerNumber;
}

// Kart çevir
function flipCard(index) {
    if (!canClick) return;
    if (gameState.cards[index].matched || gameState.cards[index].flipped) return;
    if (selectedCards.length >= 2) return;

    // Sunucuya kart çevirme isteği gönder
    ws.send(JSON.stringify({
        type: 'flipCard',
        gameId: gameId,
        playerId: playerId,
        cardIndex: index
    }));
}

// Kart çevrildiğinde
function handleCardFlipped(data) {
    gameState = data.gameState;
    updateGameBoard();
}

// Oyun sonu
function showGameOver(finalGameState) {
    gameState = finalGameState;
    showScreen('game-over-screen');

    const player1Score = finalGameState.scores[0];
    const player2Score = finalGameState.scores[1];

    let winnerText = '';
    if (player1Score > player2Score) {
        winnerText = playerNumber === 1 ? '🎉 Kazandınız!' : '😔 Kaybettiniz';
    } else if (player2Score > player1Score) {
        winnerText = playerNumber === 2 ? '🎉 Kazandınız!' : '😔 Kaybettiniz';
    } else {
        winnerText = '🤝 Berabere!';
    }

    document.getElementById('winner-display').textContent = winnerText;
    document.getElementById('final-player1-name').textContent = 'Oyuncu 1';
    document.getElementById('final-player1-score').textContent = player1Score;
    document.getElementById('final-player2-name').textContent = 'Oyuncu 2';
    document.getElementById('final-player2-score').textContent = player2Score;
}

// Oyundan ayrıl
function leaveGame() {
    if (ws && gameId && playerId) {
        ws.send(JSON.stringify({
            type: 'leaveGame',
            gameId: gameId,
            playerId: playerId
        }));
    }
    backToMenu();
}

// Ana menüye dön
function backToMenu() {
    gameId = null;
    playerId = null;
    playerNumber = null;
    gameState = null;
    selectedCards = [];
    canClick = false;
    showScreen('menu');
}

// Ekran göster
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

// Sayfa yüklendiğinde
window.addEventListener('load', async () => {
    // Domain bilgisini göster (qresoyun.com veya diğer public domain'ler için)
    const hostname = window.location.hostname;
    if (hostname !== 'localhost' && !hostname.startsWith('192.168') && !hostname.startsWith('10.') && !hostname.startsWith('127.')) {
        const domainInfo = document.getElementById('domain-info');
        if (domainInfo) {
            domainInfo.style.display = 'block';
        }
    }

    // URL'de oyun ID'si varsa otomatik katıl
    const urlParams = new URLSearchParams(window.location.search);
    const gameIdFromUrl = urlParams.get('game');

    if (gameIdFromUrl) {
        // Önce WebSocket bağlantısını kur, sonra oyuna katıl
        try {
            await connectWebSocket();
            console.log('QR koddan oyuna katılınıyor:', gameIdFromUrl);
            joinGame(gameIdFromUrl);
        } catch (error) {
            console.error('WebSocket bağlantı hatası:', error);
            alert('Sunucuya bağlanılamadı. Lütfen sayfayı yenileyin.');
        }
    } else {
        // Normal menü için WebSocket bağlantısını kur
        connectWebSocket().catch(error => {
            console.error('WebSocket bağlantı hatası:', error);
        });
    }
});
