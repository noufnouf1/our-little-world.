// ==================== YOUR FIREBASE CONFIG ====================
const firebaseConfig = {
    apiKey: "AIzaSyDmsxKxwsSsVfBjGuSrY39ItiiOc5XNOp4",
    authDomain: "our-little-world-8633b.firebaseapp.com",
    databaseURL: "https://our-little-world-8633b-default-rtdb.firebaseio.com/",
    projectId: "our-little-world-8633b",
    storageBucket: "our-little-world-8633b.firebasestorage.app",
    messagingSenderId: "591619310490",
    appId: "1:591619310490:web:a7144b09a559a01b11f023"
};

// ==================== SOUND EFFECTS ====================
const background = new Audio("background.mp3");
const choose = new Audio("choose.mp3");
const click = new Audio("click.mp3");

// Set volumes
background.volume = 0.25;
background.loop = true;
choose.volume = 0.4;
click.volume = 0.4;

// Function to play sounds safely
function playSound(sound) {
    sound.currentTime = 0;
    sound.play().catch(e => console.log("Sound blocked, waiting for user interaction"));
}

// Start background music after first user interaction
let audioStarted = false;
function startAudio() {
    if (!audioStarted) {
        background.play().catch(e => console.log("Background music needs user interaction"));
        audioStarted = true;
        document.removeEventListener('click', startAudio);
        document.removeEventListener('touchstart', startAudio);
    }
}
document.addEventListener('click', startAudio);
document.addEventListener('touchstart', startAudio);

// ==================== FIREBASE INITIALIZATION ====================
let syncEnabled = false;
let syncRef = null;
let roomId = "noufyLulyRoom";

// Try to initialize Firebase
try {
    if (typeof firebase !== 'undefined' && firebase.apps) {
        let app;
        if (firebase.apps.length === 0) {
            app = firebase.initializeApp(firebaseConfig);
        } else {
            app = firebase.app();
        }
        
        // Check if Realtime Database is accessible
        const db = firebase.database();
        syncRef = db.ref(`/coupleSpace/${roomId}`);
        
        // Test connection
        syncRef.child(".info/connected").on("value", (snap) => {
            if (snap.val() === true) {
                console.log("✅ Firebase Realtime Database connected!");
                syncEnabled = true;
                const syncStatus = document.getElementById("syncStatus");
                if (syncStatus) syncStatus.innerText = "🔁 live sync (connected)";
            }
        });
    } else {
        throw new Error("Firebase not loaded");
    }
} catch(e) {
    console.log("Firebase error:", e);
    console.log("Using localStorage fallback (sync works on same device only)");
    syncEnabled = false;
    const syncStatus = document.getElementById("syncStatus");
    if (syncStatus) syncStatus.innerText = "📡 local sync (same device)";
}

// ==================== MOOD MISSIONS ====================
const moodMissions = {
    sad: { emoji: "😢", name: "Sad", missions: [
        { title: "Virtual Hug Delivery", desc: "Send a voice note comforting your lover" },
        { title: "Letter of 100 steps", desc: "Write a tiny message or letter." },
        { title: "Nostalgia therapy", desc: "Listen to a song that reminds you of each other." },
        { title: "Plushie date", desc: "Tell each other a story as if plushies are talking." },
        { title: "Rainy day playlist", desc: "Share 3 melancholic songs." },
        { title: "Old screenshot", desc: "Find oldest sweet text and read it aloud." },
        { title: "Future promise", desc: "Write a promise for when you meet." },
        { title: "Candle ritual", desc: "Close eyes, share one wish for your relationship." },
        { title: "Color your feelings", desc: "Draw how you feel on whiteboard." },
        { title: "Memory hug", desc: "Describe a moment you felt safe with them." }
    ]},
    happy: { emoji: "😊", name: "Happy", missions: [
        { title: "Happy memory collage", desc: "Share a photo from your happiest day." },
        { title: "High-vibe playlist", desc: "Add 5 songs that scream 'us'." },
        { title: "Gratitude explosion", desc: "Send 10 things you adore about partner." },
        { title: "Virtual cookie date", desc: "Eat a snack together while talking." },
        { title: "Compliment balloon", desc: "Give 3 compliments using emojis." },
        { title: "Recreate a memory", desc: "Recreate a silly selfie from past." },
        { title: "Guess the song", desc: "Hum a tune, partner guesses." },
        { title: "Star message", desc: "Write a happy message on whiteboard." },
        { title: "Plan a surprise", desc: "Choose outfits for each other." },
        { title: "Inside joke drop", desc: "Send your favorite inside joke." }
    ]},
    anxious: { emoji: "😰", name: "Anxious", missions: [
        { title: "4-7-8 breathing", desc: "Breathe together (inhale 4, hold 7, exhale 8)." },
        { title: "Anchor plan", desc: "Decide one fixed call time for tomorrow." },
        { title: "Worry to paper", desc: "Write fear on a note, then rip it." },
        { title: "Safe voice memo", desc: "Send a comforting voice memo." },
        { title: "Grounding game", desc: "Name 5 things you see, 4 you feel, 3 you hear." },
        { title: "Certainty list", desc: "List 5 things you're sure about." },
        { title: "Comfort object", desc: "Show a comfort object on camera." },
        { title: "Affirmation swap", desc: "Write a short affirmation." },
        { title: "Safe word", desc: "Create a word that means 'I need comfort'." }
    ]},
    lonely: { emoji: "🥺", name: "Lonely", missions: [
        { title: "Goodnight ritual", desc: "Send a long message before sleeping." },
        { title: "Poem for two", desc: "Read a love poem line by line." },
        { title: "Future letter", desc: "Write a letter to open when you meet." },
        { title: "Moon gaze", desc: "Look at moon together, send a picture." },
        { title: "Photo chain", desc: "Send a heart selfie back and forth." },
        { title: "Voice letter", desc: "Record what you miss about them." },
        { title: "Creativity", desc: "Draw a cute pet and name it together." },
        { title: "Name a star", desc: "Pick a star and name it together." }
    ]},
    loved: { emoji: "🥰", name: "Loved", missions: [
        { title: "Appreciation cascade", desc: "Send 'I love when you...' messages." },
        { title: "Draw a heart", desc: "Draw a combined heart on whiteboard." },
        { title: "Loved selfie", desc: "Send kisses." },
        { title: "Love timeline", desc: "Share when you knew you loved them." },
        { title: "Voice of love", desc: "Send a loving voice note." },
        { title: "Dedicate a song", desc: "Send a song about how loved you feel." },
        { title: "Gratitude jar", desc: "Write 3 things you're grateful for." },
        { title: "Heartbeat", desc: "Count heartbeats for 15 sec, share numbers." },
        { title: "Why you", desc: "Answer 'Why did I choose you?'" },
        { title: "Future us", desc: "Describe a normal day when together." }
    ]},
    tired: { emoji: "😴", name: "Tired", missions: [
        { title: "Soft goodnight", desc: "Share one cozy thought before sleeping." },
        { title: "Sleepy sounds", desc: "Share ambient rain sounds to relax." },
        { title: "Cuddle roll call", desc: "Describe how you'd cuddle right now." },
        { title: "Doodle rest", desc: "Draw a sleepy cloud on canvas." }
    ]}
};

let moodProgress = {};
for (let key in moodMissions) moodProgress[key] = 0;

const introPage = document.getElementById("introPage");
const moodPage = document.getElementById("moodPage");
const moodEmojiSpan = document.getElementById("moodEmojiDisplay");
const moodNameSpan = document.getElementById("moodNameDisplay");
const missionTitleDiv = document.getElementById("missionTitle");
const missionDescDiv = document.getElementById("missionDesc");
const nextHintSpan = document.getElementById("nextHint");

function showMissionForMood(moodKey) {
    const moodData = moodMissions[moodKey];
    if (!moodData) return;
    const missionsArray = moodData.missions;
    let currentIdx = moodProgress[moodKey] % missionsArray.length;
    const todayMission = missionsArray[currentIdx];
    missionTitleDiv.innerText = todayMission.title;
    missionDescDiv.innerText = todayMission.desc;
    moodProgress[moodKey] = (moodProgress[moodKey] + 1) % missionsArray.length;
    nextHintSpan.innerText = `✨ next time you feel ${moodData.name}, a new mission awaits ✨`;
    moodEmojiSpan.innerText = moodData.emoji;
    moodNameSpan.innerText = moodData.name;
}

function buildMoodButtons() {
    const container = document.getElementById("dynamicMoodGrid");
    container.innerHTML = "";
    for (let [key, data] of Object.entries(moodMissions)) {
        const btn = document.createElement("button");
        btn.className = "mood-btn";
        btn.innerHTML = `${data.emoji} ${data.name}`;
        btn.addEventListener("click", () => {
            playSound(click);
            introPage.style.display = "none";
            moodPage.style.display = "block";
            showMissionForMood(key);
        });
        container.appendChild(btn);
    }
}
buildMoodButtons();

// ==================== INTRO STORY ====================
const storyBubble = document.getElementById("storyBubble");
const moodButtonsDiv = document.getElementById("moodButtonsContainer");
const skipBtn = document.getElementById("skipIntroBtn");

let introTexts = [ 
    "hello, my name is noufnouf , but you can call me noufy",
    "this is my lover Luly",
    "we love each other a lot",
    "but we are a long distance couple and that sucks :(",
    "sometime noufy doesnt know how luly feels",
    "and other times luly doesnt know how to react to noufy",
    "but most of time we just miss each other a lot and want cuddles",
    "hopefully this website can help a little",
    "can you tell me what mood you are in right now ?"
];

let introIndex = 0;

function updateStory() {
    storyBubble.innerHTML = `💬 ${introTexts[introIndex]} 💬`;
    if (introTexts[introIndex] && introTexts[introIndex].toLowerCase().includes("luly")) {
        const lulyCard = document.getElementById("lulyCard");
        if (lulyCard) {
            lulyCard.classList.remove("hidden-character");
            lulyCard.classList.add("visible-character");
            playSound(choose);
        }
    }
    if (introIndex === introTexts.length - 1) {
        moodButtonsDiv.style.display = "block";
    } else {
        moodButtonsDiv.style.display = "none";
    }
}

storyBubble.addEventListener("click", () => {
    playSound(click);
    if (introIndex < introTexts.length - 1) {
        introIndex++;
        updateStory();
    } else {
        moodButtonsDiv.style.display = "block";
    }
});

skipBtn.addEventListener("click", () => {
    playSound(click);
    introIndex = introTexts.length - 1;
    updateStory();
    moodButtonsDiv.style.display = "block";
});

updateStory();

document.getElementById("backHomeBtn").addEventListener("click", () => {
    playSound(click);
    moodPage.style.display = "none";
    introPage.style.display = "block";
});

// ==================== SYNC FUNCTION (Works with or without Firebase) ====================
function broadcastToPartner(data, key) {
    if (syncEnabled && syncRef) {
        // Firebase sync - across different devices
        syncRef.child(key).set(data).catch(err => console.log("Firebase sync error:", err));
    } else {
        // LocalStorage fallback - same device only
        localStorage.setItem(key, JSON.stringify(data));
        // Also trigger storage event manually for same tab
        window.dispatchEvent(new StorageEvent('storage', { key: key, newValue: JSON.stringify(data) }));
    }
}

function listenToPartner(key, callback) {
    if (syncEnabled && syncRef) {
        // Listen to Firebase changes (across devices)
        syncRef.child(key).on("value", (snap) => {
            const val = snap.val();
            if (val !== null && val !== undefined) {
                callback(val);
            }
        });
    } else {
        // Listen to localStorage changes (same device)
        window.addEventListener("storage", (e) => {
            if (e.key === key && e.newValue) {
                try { 
                    callback(JSON.parse(e.newValue)); 
                } catch(err) {
                    callback(e.newValue);
                }
            }
        });
    }
}

// ==================== GAME MANAGEMENT ====================
let currentGame = "whiteboard";
const gameContainer = document.getElementById("gameContainer");

function renderGame() {
    if (currentGame === "whiteboard") renderWhiteboard();
    else if (currentGame === "puzzle") renderPuzzle();
    else if (currentGame === "would") renderWouldRather();
    else if (currentGame === "ttt") renderTicTacToe();
    else if (currentGame === "memory") renderMemoryMatch();
}

// Game Tab Switching
document.querySelectorAll(".game-tab").forEach(tab => {
    tab.addEventListener("click", () => {
        playSound(click);
        document.querySelectorAll(".game-tab").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        currentGame = tab.dataset.game;
        renderGame();
    });
});

// ==================== 1. WHITEBOARD ====================
function renderWhiteboard() {
    gameContainer.innerHTML = `
        <canvas id="syncCanvas" width="500" height="350" style="width:100%; height:auto; border-radius:20px; background:#fff7f0;"></canvas>
        <div class="whiteboard-tools">
            <button id="colorBtnW">🎨 Color</button>
            <button id="clearBtnW">🧽 Clear</button>
        </div>
    `;
    const canvas = document.getElementById("syncCanvas");
    const ctx = canvas.getContext("2d");
    canvas.width = 500; canvas.height = 350;
    ctx.fillStyle = "#fff7f0";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#6b3f2a";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    
    let drawing = false, lastPoint = null, currentColor = "#6b3f2a";
    
    function getCoords(e) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        let cx, cy;
        if (e.touches) { cx = e.touches[0].clientX; cy = e.touches[0].clientY; }
        else { cx = e.clientX; cy = e.clientY; }
        return { x: (cx - rect.left) * scaleX, y: (cy - rect.top) * scaleY };
    }
    
    function draw(x, y, isDrawing, lx, ly) {
        if (isDrawing) { ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(x, y); ctx.stroke(); }
        else { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y); ctx.stroke(); }
    }
    
    function start(e) {
        drawing = true;
        const p = getCoords(e);
        lastPoint = p;
        draw(p.x, p.y, false, p.x, p.y);
        broadcastToPartner({ type: "draw", x: p.x, y: p.y, isDrawing: false, lx: p.x, ly: p.y, color: currentColor }, "canvasSync");
        e.preventDefault();
    }
    function move(e) {
        if (!drawing) return;
        const p = getCoords(e);
        if (lastPoint) {
            draw(p.x, p.y, true, lastPoint.x, lastPoint.y);
            broadcastToPartner({ type: "draw", x: p.x, y: p.y, isDrawing: true, lx: lastPoint.x, ly: lastPoint.y, color: currentColor }, "canvasSync");
        }
        lastPoint = p;
        e.preventDefault();
    }
    function end() { drawing = false; lastPoint = null; }
    
    canvas.addEventListener("mousedown", start); canvas.addEventListener("mousemove", move);
    canvas.addEventListener("mouseup", end); canvas.addEventListener("touchstart", start);
    canvas.addEventListener("touchmove", move); canvas.addEventListener("touchend", end);
    
    document.getElementById("colorBtnW").onclick = () => {
        playSound(click);
        const colors = ["#cc5a3a", "#3b7a5e", "#b56576", "#e9b35f", "#4a6fa5" , "#c40c0c" , "#000000" , "#6b3f2a"];
        currentColor = colors[Math.floor(Math.random() * colors.length)];
        ctx.strokeStyle = currentColor;
    };
    document.getElementById("clearBtnW").onclick = () => {
        playSound(click);
        ctx.fillStyle = "#fff7f0";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        broadcastToPartner({ type: "clear" }, "canvasSync");
    };
    
    listenToPartner("canvasSync", (data) => {
        if (data.type === "draw") {
            const prev = ctx.strokeStyle;
            ctx.strokeStyle = data.color || "#6b3f2a";
            if (data.isDrawing) { ctx.beginPath(); ctx.moveTo(data.lx, data.ly); ctx.lineTo(data.x, data.y); ctx.stroke(); }
            else { ctx.beginPath(); ctx.moveTo(data.x, data.y); ctx.lineTo(data.x, data.y); ctx.stroke(); }
            ctx.strokeStyle = prev;
        } else if (data.type === "clear") {
            ctx.fillStyle = "#fff7f0";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
    });
}

// ==================== 2. PUZZLE ====================
let puzzleTiles = [1,2,3,4,5,6,7,8,9];
function renderPuzzle() {
    gameContainer.innerHTML = `<div class="puzzle-grid" id="puzzleGrid"></div><button class="reset-game" id="shuffleSync">🔄 Shuffle</button>`;
    function updateGrid() {
        const grid = document.getElementById("puzzleGrid");
        if (!grid) return;
        grid.innerHTML = "";
        for (let i = 0; i < 9; i++) {
            const val = puzzleTiles[i];
            const tile = document.createElement("div");
            tile.className = "puzzle-tile" + (val === 9 ? " empty" : "");
            tile.innerText = val === 9 ? "⬜" : val;
            tile.onclick = () => tryMove(i);
            grid.appendChild(tile);
        }
        if (checkWin()) setTimeout(() => alert("🎉 Puzzle solved! 🎉"), 100);
    }
    function tryMove(idx) {
        const emptyIdx = puzzleTiles.indexOf(9);
        const rowC = Math.floor(idx / 3), colC = idx % 3;
        const rowE = Math.floor(emptyIdx / 3), colE = emptyIdx % 3;
        if (Math.abs(rowC - rowE) + Math.abs(colC - colE) === 1) {
            [puzzleTiles[idx], puzzleTiles[emptyIdx]] = [puzzleTiles[emptyIdx], puzzleTiles[idx]];
            updateGrid();
            broadcastToPartner(puzzleTiles, "puzzleSync");
        }
    }
    function checkWin() {
        for (let i = 0; i < 8; i++) if (puzzleTiles[i] !== i + 1) return false;
        return puzzleTiles[8] === 9;
    }
    document.getElementById("shuffleSync").onclick = () => {
        playSound(click);
        for (let i = 0; i < 30; i++) {
            let a = Math.floor(Math.random() * 9), b = Math.floor(Math.random() * 9);
            [puzzleTiles[a], puzzleTiles[b]] = [puzzleTiles[b], puzzleTiles[a]];
        }
        updateGrid();
        broadcastToPartner(puzzleTiles, "puzzleSync");
    };
    listenToPartner("puzzleSync", (data) => { if (Array.isArray(data)) { puzzleTiles = data; updateGrid(); } });
    updateGrid();
}

// ==================== 3. WOULD YOU RATHER ====================
const wyrQuestions = [
    "Would you rather have a cozy indoor date or outdoor adventure?",
    "Would you rather give up sweets or memes for a month?",
    "Would you rather live 5 minutes closer or get 5 extra hugs per day?",
    "Would you rather travel to the past or future together?",
    "Would you rather cook together or order takeout?",
    "Would you rather have telepathy or teleportation to see each other?",
    "Would you rather sing karaoke or dance together on video call?"
];
function renderWouldRather() {
    gameContainer.innerHTML = `<div class="question-box" id="wyrQ">${wyrQuestions[0]}</div><button class="game-btn" id="wyrNew">✨ New Question ✨</button>`;
    listenToPartner("wouldRather", (q) => { if (q) document.getElementById("wyrQ").innerText = q; });
    document.getElementById("wyrNew").onclick = () => {
        playSound(click);
        const q = wyrQuestions[Math.floor(Math.random() * wyrQuestions.length)];
        document.getElementById("wyrQ").innerText = q;
        broadcastToPartner(q, "wouldRather");
    };
}

// ==================== 4. TIC-TAC-TOE ====================
let tttBoard = ["", "", "", "", "", "", "", "", ""];
let tttTurn = "X";
function renderTicTacToe() {
    gameContainer.innerHTML = `<div class="ttt-grid" id="tttGrid"></div><div class="ttt-status" id="tttStatus">Turn: X</div><button class="game-btn" id="resetTtt">🔄 Reset Game</button>`;
    function updateBoard() {
        const grid = document.getElementById("tttGrid");
        if (!grid) return;
        grid.innerHTML = "";
        for (let i = 0; i < 9; i++) {
            const cell = document.createElement("div");
            cell.className = "ttt-cell";
            cell.innerText = tttBoard[i];
            cell.onclick = () => makeMove(i);
            grid.appendChild(cell);
        }
        document.getElementById("tttStatus").innerText = `Turn: ${tttTurn}`;
    }
    function makeMove(idx) {
        if (tttBoard[idx] !== "") return;
        tttBoard[idx] = tttTurn;
        let winner = checkWinT();
        if (winner) {
            alert(winner === "tie" ? "It's a tie! 🤝" : `🎉 ${winner} wins! 🎉`);
            resetGame();
        } else {
            tttTurn = tttTurn === "X" ? "O" : "X";
            broadcastToPartner({ board: tttBoard, turn: tttTurn }, "tttSync");
            updateBoard();
        }
    }
    function checkWinT() {
        const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
        for (let l of lines) {
            const a = tttBoard[l[0]], b = tttBoard[l[1]], c = tttBoard[l[2]];
            if (a && a === b && b === c) return a;
        }
        if (tttBoard.every(v => v !== "")) return "tie";
        return null;
    }
    function resetGame() {
        tttBoard = ["", "", "", "", "", "", "", "", ""];
        tttTurn = "X";
        broadcastToPartner({ board: tttBoard, turn: tttTurn }, "tttSync");
        updateBoard();
    }
    listenToPartner("tttSync", (data) => {
        if (data.board) { tttBoard = data.board; tttTurn = data.turn; updateBoard(); }
    });
    document.getElementById("resetTtt").onclick = () => {
        playSound(click);
        resetGame();
    };
    updateBoard();
}

// ==================== 5. MEMORY MATCH ====================
const memoryIcons = ["🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼"];
let memoryCards = [], memoryOpen = [], memoryMatched = [], memoryLock = false;
function renderMemoryMatch() {
    memoryCards = [...memoryIcons, ...memoryIcons];
    for (let i = memoryCards.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [memoryCards[i], memoryCards[j]] = [memoryCards[j], memoryCards[i]];
    }
    memoryOpen = []; memoryMatched = []; memoryLock = false;
    gameContainer.innerHTML = `<div class="memory-grid" id="memoryGrid"></div><button class="game-btn" id="resetMem">🔄 New Game</button>`;
    let selectedIdx = null;
    function updateGrid() {
        const grid = document.getElementById("memoryGrid");
        if (!grid) return;
        grid.innerHTML = "";
        for (let i = 0; i < memoryCards.length; i++) {
            const card = document.createElement("div");
            card.className = "memory-card" + (memoryMatched.includes(i) ? " matched" : "");
            card.innerText = (memoryOpen.includes(i) || memoryMatched.includes(i) || selectedIdx === i) ? memoryCards[i] : "?";
            card.onclick = () => handleClick(i);
            grid.appendChild(card);
        }
    }
    function handleClick(i) {
        if (memoryLock || memoryMatched.includes(i) || selectedIdx === i || memoryOpen.includes(i)) return;
        if (selectedIdx === null) {
            selectedIdx = i;
            updateGrid();
        } else {
            const a = memoryCards[selectedIdx], b = memoryCards[i];
            if (a === b && selectedIdx !== i) {
                memoryMatched.push(selectedIdx, i);
                broadcastToPartner(memoryMatched, "memoryMatched");
                selectedIdx = null;
                updateGrid();
                if (memoryMatched.length === memoryCards.length) setTimeout(() => alert("🎉 Memory complete! You rock! 🎉"), 100);
            } else {
                memoryLock = true;
                setTimeout(() => {
                    selectedIdx = null;
                    memoryLock = false;
                    updateGrid();
                }, 700);
                updateGrid();
            }
        }
    }
    listenToPartner("memoryMatched", (data) => { if (Array.isArray(data)) { memoryMatched = data; updateGrid(); } });
    document.getElementById("resetMem").onclick = () => {
        playSound(click);
        renderMemoryMatch();
        broadcastToPartner([], "memoryMatched");
    };
    updateGrid();
}

// Start with whiteboard
renderWhiteboard();