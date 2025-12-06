const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');
const os = require('os');
const { v4: uuidv4 } = require('uuid');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const PORT = process.env.PORT || 3000;

// Yerel ağ IP adresini al
function getLocalIpAddress() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            // IPv4 ve dahili olmayan adresleri filtrele
            if (iface.family === 'IPv4' && !iface.internal) {
                return iface.address;
            }
        }
    }
    return 'localhost';
}

// Oyun durumları
const games = new Map();
const playerConnections = new Map();

// Statik dosyaları sun
app.use(express.static(path.join(__dirname, 'public')));

// API endpoint - Sunucu IP adresini döndür
app.get('/api/server-info', (req, res) => {
    const localIp = getLocalIpAddress();
    res.json({
        ip: localIp,
        port: PORT,
        url: `http://${localIp}:${PORT}`
    });
});

// Oyun oluştur
function createGame() {
    const gameId = generateGameId();
    const game = {
        id: gameId,
        players: [],
        cards: generateCards(),
        currentTurn: 1,
        scores: [0, 0],
        flippedCards: [],
        matchedPairs: 0,
        state: 'waiting' // waiting, playing, finished
    };
    games.set(gameId, game);
    return game;
}

// Oyun ID üret
function generateGameId() {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
}

// Kartları oluştur
function generateCards() {
    const values = [0, 1, 2, 3, 4, 5]; // 6 farklı değer
    const pairs = [...values, ...values]; // Her değerden 2 tane

    // Kartları karıştır
    const shuffled = pairs.sort(() => Math.random() - 0.5);

    return shuffled.map((value, index) => ({
        id: index,
        value: value,
        flipped: false,
        matched: false
    }));
}

// Oyun durumunu gönder
function sendGameState(gameId) {
    const game = games.get(gameId);
    if (!game) return;

    const stateMessage = {
        type: 'gameState',
        gameState: {
            cards: game.cards,
            currentTurn: game.currentTurn,
            scores: game.scores,
            state: game.state
        }
    };

    game.players.forEach(player => {
        const ws = playerConnections.get(player.id);
        if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify(stateMessage));
        }
    });
}

// Kart çevir
function flipCard(gameId, playerId, cardIndex) {
    const game = games.get(gameId);
    if (!game) return { success: false, error: 'Oyun bulunamadı' };

    // Oyun durumu kontrolü
    if (game.state !== 'playing') {
        return { success: false, error: 'Oyun henüz başlamadı' };
    }

    // Oyuncu sırası kontrolü
    const playerIndex = game.players.findIndex(p => p.id === playerId);
    if (playerIndex + 1 !== game.currentTurn) {
        return { success: false, error: 'Sıra sizde değil' };
    }

    // Kart kontrolü
    const card = game.cards[cardIndex];
    if (!card || card.matched || card.flipped) {
        return { success: false, error: 'Geçersiz kart' };
    }

    // Kartı çevir
    card.flipped = true;
    game.flippedCards.push(cardIndex);

    // İki kart çevrildi mi?
    if (game.flippedCards.length === 2) {
        const [index1, index2] = game.flippedCards;
        const card1 = game.cards[index1];
        const card2 = game.cards[index2];

        // Kartlar eşleşiyor mu?
        if (card1.value === card2.value) {
            // Eşleşti
            setTimeout(() => {
                card1.matched = true;
                card2.matched = true;
                game.scores[playerIndex]++;
                game.matchedPairs++;
                game.flippedCards = [];

                // Oyun bitti mi?
                if (game.matchedPairs === 6) {
                    game.state = 'finished';
                    game.players.forEach(player => {
                        const ws = playerConnections.get(player.id);
                        if (ws && ws.readyState === WebSocket.OPEN) {
                            ws.send(JSON.stringify({
                                type: 'gameOver',
                                gameState: {
                                    cards: game.cards,
                                    currentTurn: game.currentTurn,
                                    scores: game.scores,
                                    state: game.state
                                }
                            }));
                        }
                    });
                } else {
                    sendGameState(gameId);
                }
            }, 1000);
        } else {
            // Eşleşmedi
            setTimeout(() => {
                card1.flipped = false;
                card2.flipped = false;
                game.flippedCards = [];
                game.currentTurn = game.currentTurn === 1 ? 2 : 1;
                sendGameState(gameId);
            }, 1500);
        }
    }

    return { success: true, gameState: game };
}

// WebSocket bağlantıları
wss.on('connection', (ws) => {
    console.log('Yeni client bağlandı');

    ws.on('message', (message) => {
        try {
            const data = JSON.parse(message);

            switch(data.type) {
                case 'createGame': {
                    const game = createGame();
                    const playerId = uuidv4();

                    game.players.push({
                        id: playerId,
                        number: 1
                    });

                    playerConnections.set(playerId, ws);

                    ws.send(JSON.stringify({
                        type: 'gameCreated',
                        gameId: game.id,
                        playerId: playerId
                    }));

                    console.log(`Oyun oluşturuldu: ${game.id}`);
                    break;
                }

                case 'joinGame': {
                    const game = games.get(data.gameId);

                    if (!game) {
                        ws.send(JSON.stringify({
                            type: 'error',
                            message: 'Oyun bulunamadı'
                        }));
                        break;
                    }

                    if (game.players.length >= 2) {
                        ws.send(JSON.stringify({
                            type: 'error',
                            message: 'Oyun dolu'
                        }));
                        break;
                    }

                    const playerId = uuidv4();
                    game.players.push({
                        id: playerId,
                        number: 2
                    });

                    playerConnections.set(playerId, ws);

                    // Oyunu başlat
                    game.state = 'playing';

                    // İkinci oyuncuya oyun durumunu gönder
                    ws.send(JSON.stringify({
                        type: 'gameJoined',
                        gameId: game.id,
                        playerId: playerId,
                        gameState: {
                            cards: game.cards,
                            currentTurn: game.currentTurn,
                            scores: game.scores,
                            state: game.state
                        }
                    }));

                    // İlk oyuncuya oyuncu katıldı mesajı gönder
                    const firstPlayer = game.players[0];
                    const firstPlayerWs = playerConnections.get(firstPlayer.id);
                    if (firstPlayerWs && firstPlayerWs.readyState === WebSocket.OPEN) {
                        firstPlayerWs.send(JSON.stringify({
                            type: 'playerJoined',
                            gameState: {
                                cards: game.cards,
                                currentTurn: game.currentTurn,
                                scores: game.scores,
                                state: game.state
                            }
                        }));
                    }

                    console.log(`Oyuncu oyuna katıldı: ${game.id}`);
                    break;
                }

                case 'flipCard': {
                    const result = flipCard(data.gameId, data.playerId, data.cardIndex);

                    if (!result.success) {
                        ws.send(JSON.stringify({
                            type: 'error',
                            message: result.error
                        }));
                    } else {
                        // Tüm oyunculara güncellemeyi gönder
                        const game = games.get(data.gameId);
                        game.players.forEach(player => {
                            const playerWs = playerConnections.get(player.id);
                            if (playerWs && playerWs.readyState === WebSocket.OPEN) {
                                playerWs.send(JSON.stringify({
                                    type: 'cardFlipped',
                                    gameState: {
                                        cards: result.gameState.cards,
                                        currentTurn: result.gameState.currentTurn,
                                        scores: result.gameState.scores,
                                        state: result.gameState.state
                                    }
                                }));
                            }
                        });
                    }
                    break;
                }

                case 'leaveGame': {
                    const game = games.get(data.gameId);
                    if (game) {
                        // Diğer oyuncuya bildir
                        game.players.forEach(player => {
                            if (player.id !== data.playerId) {
                                const playerWs = playerConnections.get(player.id);
                                if (playerWs && playerWs.readyState === WebSocket.OPEN) {
                                    playerWs.send(JSON.stringify({
                                        type: 'playerLeft'
                                    }));
                                }
                            }
                        });

                        // Oyunu sil
                        games.delete(data.gameId);
                        playerConnections.delete(data.playerId);
                    }
                    break;
                }
            }
        } catch (error) {
            console.error('Mesaj işleme hatası:', error);
        }
    });

    ws.on('close', () => {
        console.log('Client bağlantısı kapandı');

        // Bağlantısı kopan oyuncunun oyununu temizle
        playerConnections.forEach((connection, playerId) => {
            if (connection === ws) {
                games.forEach((game, gameId) => {
                    const playerIndex = game.players.findIndex(p => p.id === playerId);
                    if (playerIndex !== -1) {
                        // Diğer oyuncuya bildir
                        game.players.forEach(player => {
                            if (player.id !== playerId) {
                                const playerWs = playerConnections.get(player.id);
                                if (playerWs && playerWs.readyState === WebSocket.OPEN) {
                                    playerWs.send(JSON.stringify({
                                        type: 'playerLeft'
                                    }));
                                }
                            }
                        });

                        games.delete(gameId);
                    }
                });
                playerConnections.delete(playerId);
            }
        });
    });
});

// Sunucuyu başlat
server.listen(PORT, '0.0.0.0', () => {
    const localIp = getLocalIpAddress();
    console.log('\n🎮 QR Kod Eşleştirme Oyunu Sunucusu Başlatıldı\n');
    console.log(`📱 Mobil cihazınızdan erişmek için:`);
    console.log(`   http://${localIp}:${PORT}\n`);
    console.log(`💻 Bilgisayardan erişmek için:`);
    console.log(`   http://localhost:${PORT}\n`);
    console.log(`ℹ️  Her iki cihazın da aynı Wi-Fi ağında olduğundan emin olun.\n`);
});
