(() => {
  'use strict';

  // Configuration
  const MAX_LIVES = 6; // number of parts in SVG
  const WORDS_EN = [
    'JAVASCRIPT','PYTHON','DEVELOPER','FUNCTION','VARIABLE','REACT','COMPILER','ALGORITHM','BROWSER','ASYNC',
    'PACKAGE','GITHUB','COMMAND','PROMISE','CLOSURE','ITERATOR','MODULE','OBJECT','STRING','EVENT'
  ];
  const WORD_LIST = [...WORDS_EN];

  // State
  let secret = '';
  let guessed = new Set();
  let wrong = new Set();
  let lives = MAX_LIVES;
  let wins = 0, losses = 0;

  // Elements
  const elWord = document.getElementById('word');
  const elWrong = document.getElementById('wrong-letters');
  const elLives = document.getElementById('lives');
  const elMsg = document.getElementById('message');
  const elKeyboard = document.getElementById('keyboard');
  const elWins = document.getElementById('wins');
  const elLosses = document.getElementById('losses');
  const btnNew = document.getElementById('new-game');
  const btnReveal = document.getElementById('reveal');

  const parts = [
    document.getElementById('head'),
    document.getElementById('body'),
    document.getElementById('armL'),
    document.getElementById('armR'),
    document.getElementById('legL'),
    document.getElementById('legR'),
  ];

  // Utility
  const normalize = (s) => s.normalize('NFD').replace(/\p{Diacritic}/gu,'');
  const pick = () => WORD_LIST[Math.floor(Math.random()*WORD_LIST.length)];
  const isLetter = (ch) => /^[A-ZÑ]$/.test(ch);

  function saveStats(){
    try{ localStorage.setItem('hangman:stats', JSON.stringify({wins, losses})); }catch{}
  }
  function loadStats(){
    try{
      const raw = localStorage.getItem('hangman:stats');
      if(raw){ const s = JSON.parse(raw); wins = s.wins||0; losses = s.losses||0; }
    }catch{}
    elWins.textContent = wins;
    elLosses.textContent = losses;
  }

  // Rendering
  function renderWord(){
    elWord.innerHTML = '';
    for(const ch of secret){
      const slot = document.createElement('span');
      slot.className = 'letter-slot';
      slot.textContent = guessed.has(ch) || !isLetter(ch) ? ch : '';
      elWord.appendChild(slot);
    }
  }
  function renderWrong(){
    elWrong.textContent = [...wrong].join(' ');
  }
  function renderLives(){
    elLives.textContent = lives;
  }
  function renderParts(){
    const shown = MAX_LIVES - lives;
    parts.forEach((el, i) => {
      el.classList.toggle('hidden', i >= shown);
    });
  }
  function setMessage(msg, type='info'){
    elMsg.textContent = msg || '';
    elMsg.style.color = type === 'error' ? 'var(--danger)' : type === 'success' ? 'var(--success)' : 'var(--accent)';
  }

  // Keyboard
  const LETTERS = 'QWERTYUIOPASDFGHJKLÑZXCVBNM'.split('');
  const keyEls = new Map();
  function buildKeyboard(){
    elKeyboard.innerHTML = '';
    keyEls.clear();
    for(const L of LETTERS){
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'key';
      btn.textContent = L;
      btn.addEventListener('click', () => handleGuess(L));
      elKeyboard.appendChild(btn);
      keyEls.set(L, btn);
    }
  }
  function updateKeyboard(){
    for(const [L, btn] of keyEls){
      btn.disabled = guessed.has(L) || wrong.has(L) || gameOver();
      btn.classList.toggle('correct', guessed.has(L));
      btn.classList.toggle('wrong', wrong.has(L));
    }
  }

  // Game logic
  function reset(word){
    secret = normalize((word || pick()).toUpperCase());
    guessed.clear(); wrong.clear();
    lives = MAX_LIVES;
    setMessage('');
    renderWord();
    renderWrong();
    renderLives();
    renderParts();
    updateKeyboard();
  }
  function gameWon(){
    return secret.split('').every(ch => !isLetter(ch) || guessed.has(ch));
  }
  function gameLost(){
    return lives <= 0;
  }
  function gameOver(){
    return gameWon() || gameLost();
  }
  function finish(win){
    if(win){
      wins++; setMessage('You win! 🎉', 'success');
    }else{
      losses++; setMessage(`You lose. The word was: ${secret}`, 'error');
      // reveal
      guessed = new Set([...guessed, ...secret.replace(/[^A-ZÑ]/g,'').split('')]);
      renderWord();
    }
    renderLives(); renderParts(); updateKeyboard();
    elWins.textContent = wins; elLosses.textContent = losses; saveStats();
  }

  function handleGuess(letter){
    if(gameOver()) return;
    const L = normalize(letter.toUpperCase());
    if(!isLetter(L)) return;
    if(guessed.has(L) || wrong.has(L)) return;

    if(secret.includes(L)){
      guessed.add(L);
      renderWord();
      setMessage('Nice!');
      if(gameWon()) finish(true);
    }else{
      wrong.add(L);
      lives -= 1;
      renderWrong();
      renderLives();
      renderParts();
      setMessage('Nope.');
      if(gameLost()) finish(false);
    }
    updateKeyboard();
  }

  // Physical keyboard support
  window.addEventListener('keydown', (e) => {
    const key = e.key.toUpperCase();
    if(key === 'ENTER'){ e.preventDefault(); if(gameOver()) btnNew.click(); return; }
    if(key === 'BACKSPACE'){ e.preventDefault(); return; }
    if(/^[A-ZÑ]$/.test(key)){
      e.preventDefault(); handleGuess(key);
    }
  });

  // Buttons
  btnNew.addEventListener('click', () => reset());
  btnReveal.addEventListener('click', () => {
    if(gameOver()) return;
    lives = 0; finish(false);
  });

  // Init
  buildKeyboard();
  loadStats();
  reset();
})();
