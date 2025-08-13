const words = [
    "javascript", "hangman", "programming", "challenge", "computer", "window", "canvas", "variable", "function", "object"
];

let selectedWord = "";
let guessedLetters = [];
let wrongGuesses = 0;
const maxWrong = 6;

const wordDisplay = document.getElementById("wordDisplay");
const lettersDiv = document.getElementById("letters");
const messageDiv = document.getElementById("message");
const restartBtn = document.getElementById("restartBtn");
const canvas = document.getElementById("hangmanCanvas");
const ctx = canvas.getContext("2d");

function pickWord() {
    selectedWord = words[Math.floor(Math.random() * words.length)];
}

function drawHangman() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Base
    ctx.beginPath(); ctx.moveTo(20, 230); ctx.lineTo(180, 230); ctx.stroke();
    // Pole
    ctx.beginPath(); ctx.moveTo(50, 230); ctx.lineTo(50, 30); ctx.lineTo(130, 30); ctx.lineTo(130, 50); ctx.stroke();
    if (wrongGuesses > 0) { // Head
        ctx.beginPath(); ctx.arc(130, 70, 20, 0, Math.PI * 2); ctx.stroke();
    }
    if (wrongGuesses > 1) { // Body
        ctx.beginPath(); ctx.moveTo(130, 90); ctx.lineTo(130, 150); ctx.stroke();
    }
    if (wrongGuesses > 2) { // Left arm
        ctx.beginPath(); ctx.moveTo(130, 110); ctx.lineTo(100, 130); ctx.stroke();
    }
    if (wrongGuesses > 3) { // Right arm
        ctx.beginPath(); ctx.moveTo(130, 110); ctx.lineTo(160, 130); ctx.stroke();
    }
    if (wrongGuesses > 4) { // Left leg
        ctx.beginPath(); ctx.moveTo(130, 150); ctx.lineTo(110, 200); ctx.stroke();
    }
    if (wrongGuesses > 5) { // Right leg
        ctx.beginPath(); ctx.moveTo(130, 150); ctx.lineTo(150, 200); ctx.stroke();
    }
}

function displayWord() {
    wordDisplay.textContent = selectedWord
        .split("")
        .map(letter => guessedLetters.includes(letter) ? letter : "_")
        .join(" ");
}

function displayLetters() {
    lettersDiv.innerHTML = "";
    for (let i = 65; i <= 90; i++) {
        const letter = String.fromCharCode(i).toLowerCase();
        const btn = document.createElement("button");
        btn.textContent = letter;
        btn.className = "letter-btn";
        btn.disabled = guessedLetters.includes(letter) || isGameOver();
        btn.onclick = () => handleGuess(letter);
        lettersDiv.appendChild(btn);
    }
}

function handleGuess(letter) {
    if (guessedLetters.includes(letter) || isGameOver()) return;
    guessedLetters.push(letter);
    if (!selectedWord.includes(letter)) {
        wrongGuesses++;
        drawHangman();
    }
    updateGame();
}

function isGameOver() {
    return wrongGuesses >= maxWrong || selectedWord.split("").every(l => guessedLetters.includes(l));
}

function updateGame() {
    displayWord();
    displayLetters();
    if (selectedWord.split("").every(l => guessedLetters.includes(l))) {
        messageDiv.textContent = "Congratulations! You won!";
    } else if (wrongGuesses >= maxWrong) {
        messageDiv.textContent = `Game Over! The word was: ${selectedWord}`;
    } else {
        messageDiv.textContent = "";
    }
}

function restartGame() {
    guessedLetters = [];
    wrongGuesses = 0;
    pickWord();
    drawHangman();
    updateGame();
}

restartBtn.onclick = restartGame;

// Initialize game
pickWord();
drawHangman();
updateGame();
