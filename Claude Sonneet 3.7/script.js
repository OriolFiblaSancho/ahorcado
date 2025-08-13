// Game variables
const wordsList = [
    { word: "javascript", hint: "A popular programming language" },
    { word: "hangman", hint: "The name of this game" },
    { word: "computer", hint: "Electronic device for processing data" },
    { word: "algorithm", hint: "Step by step procedure to solve a problem" },
    { word: "database", hint: "Organized collection of data" },
    { word: "keyboard", hint: "Input device with keys" },
    { word: "network", hint: "Group of interconnected computers" },
    { word: "internet", hint: "Global computer network" },
    { word: "software", hint: "Computer programs" },
    { word: "hardware", hint: "Physical components of a computer" },
    { word: "browser", hint: "Program used to access websites" },
    { word: "encryption", hint: "Process of encoding information" },
    { word: "protocol", hint: "Set of rules for data exchange" },
    { word: "server", hint: "Computer that provides resources" },
    { word: "pixel", hint: "Smallest element of a display" },
    { word: "function", hint: "Block of organized, reusable code" },
    { word: "variable", hint: "Storage location paired with a name" },
    { word: "interface", hint: "Point of interaction between components" },
    { word: "developer", hint: "Person who creates software" },
    { word: "framework", hint: "Platform for developing software applications" }
];

// DOM Elements
const wordDisplay = document.getElementById('wordDisplay');
const hint = document.getElementById('hint');
const incorrectLetters = document.getElementById('incorrectLetters');
const guessesLeft = document.getElementById('guessesLeft');
const message = document.getElementById('message');
const keyboard = document.getElementById('keyboard');
const newGameBtn = document.getElementById('newGameBtn');
const hintBtn = document.getElementById('hintBtn');
const winCount = document.getElementById('winCount');
const lossCount = document.getElementById('lossCount');
const hangmanParts = document.querySelectorAll('.man-part');

// Game state
let currentWord = '';
let currentWordArr = [];
let correctGuesses = [];
let wrongGuesses = [];
let maxGuesses = 6;
let gameOver = false;
let wins = 0;
let losses = 0;

// Initialize the game
function init() {
    // Create keyboard
    createKeyboard();
    
    // Start a new game
    newGame();
    
    // Event listeners
    newGameBtn.addEventListener('click', newGame);
    hintBtn.addEventListener('click', showHint);
    
    // Listen for keyboard events
    document.addEventListener('keydown', handleKeyPress);
}

// Create the onscreen keyboard
function createKeyboard() {
    const letters = 'abcdefghijklmnopqrstuvwxyz';
    
    for (let letter of letters) {
        const keyBtn = document.createElement('div');
        keyBtn.className = 'key';
        keyBtn.textContent = letter;
        keyBtn.dataset.key = letter;
        keyBtn.addEventListener('click', () => handleGuess(letter));
        keyboard.appendChild(keyBtn);
    }
}

// Start a new game
function newGame() {
    // Reset game state
    correctGuesses = [];
    wrongGuesses = [];
    gameOver = false;
    
    // Hide hint initially
    document.querySelector('.hint-text').style.display = 'none';
    
    // Reset hangman drawing
    hangmanParts.forEach(part => part.classList.add('hidden'));
    
    // Reset message
    message.textContent = '';
    message.className = 'message';
    
    // Reset incorrect letters
    incorrectLetters.textContent = '';
    
    // Reset guesses left
    guessesLeft.textContent = maxGuesses;
    
    // Reset keyboard
    const keys = document.querySelectorAll('.key');
    keys.forEach(key => {
        key.classList.remove('used', 'correct', 'incorrect');
    });
    
    // Select random word
    const randomIndex = Math.floor(Math.random() * wordsList.length);
    const wordData = wordsList[randomIndex];
    currentWord = wordData.word.toLowerCase();
    currentWordArr = currentWord.split('');
    
    // Set the hint
    hint.textContent = wordData.hint;
    
    // Display word placeholders
    updateWordDisplay();
}

// Update word display with correctly guessed letters
function updateWordDisplay() {
    wordDisplay.innerHTML = '';
    
    currentWordArr.forEach(letter => {
        const letterElement = document.createElement('div');
        letterElement.className = 'letter';
        
        if (correctGuesses.includes(letter)) {
            letterElement.textContent = letter;
        }
        
        wordDisplay.appendChild(letterElement);
    });
}

// Handle letter guess
function handleGuess(letter) {
    if (gameOver || correctGuesses.includes(letter) || wrongGuesses.includes(letter)) {
        return;
    }
    
    // Update keyboard UI
    const keyElement = document.querySelector(`.key[data-key="${letter}"]`);
    keyElement.classList.add('used');
    
    if (currentWordArr.includes(letter)) {
        // Correct guess
        correctGuesses.push(letter);
        keyElement.classList.add('correct');
        
        // Update word display
        updateWordDisplay();
        
        // Check if player won
        if (currentWordArr.every(letter => correctGuesses.includes(letter))) {
            endGame(true);
        }
    } else {
        // Wrong guess
        wrongGuesses.push(letter);
        keyElement.classList.add('incorrect');
        
        // Update incorrect letters display
        incorrectLetters.textContent = wrongGuesses.join(' ');
        
        // Update guesses left
        const remainingGuesses = maxGuesses - wrongGuesses.length;
        guessesLeft.textContent = remainingGuesses;
        
        // Show hangman part
        if (wrongGuesses.length <= maxGuesses) {
            hangmanParts[wrongGuesses.length - 1].classList.remove('hidden');
        }
        
        // Check if player lost
        if (wrongGuesses.length === maxGuesses) {
            endGame(false);
        }
    }
}

// Handle keyboard press
function handleKeyPress(e) {
    const key = e.key.toLowerCase();
    
    // Check if key is a letter
    if (/^[a-z]$/.test(key)) {
        handleGuess(key);
    }
}

// End the game
function endGame(isWin) {
    gameOver = true;
    
    if (isWin) {
        message.textContent = 'You won!';
        message.className = 'message success';
        wins++;
        winCount.textContent = wins;
    } else {
        message.textContent = `You lost! The word was: ${currentWord}`;
        message.className = 'message error';
        losses++;
        lossCount.textContent = losses;
    }
}

// Show hint
function showHint() {
    document.querySelector('.hint-text').style.display = 'block';
}

// Initialize the game when the page loads
window.addEventListener('load', init);
