/**
 * challengePuzzles.js
 * Interactive keyboard- and touch-friendly mini-puzzles for the 9 ÉLORIA Royal Challenges.
 * Every puzzle supports number keys (1-6), Enter/Space, Escape, and tap/click.
 */

export function createPuzzleController({ audio, onSolved }) {
  const modal = document.getElementById('puzzle-modal');
  const stepEl = document.getElementById('puzzle-step');
  const titleEl = document.getElementById('puzzle-title');
  const promptEl = document.getElementById('puzzle-prompt');
  const bodyEl = document.getElementById('puzzle-body');
  const statusEl = document.getElementById('puzzle-status');
  const closeBtn = document.getElementById('puzzle-close-btn');

  let activeChallenge = null;
  let keyHandler = null;

  function close() {
    if (modal) modal.hidden = true;
    if (keyHandler) {
      window.removeEventListener('keydown', keyHandler);
      keyHandler = null;
    }
    activeChallenge = null;
  }

  closeBtn?.addEventListener('click', close);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });

  function setHeader(ch, promptText, statusText = '') {
    if (stepEl) stepEl.textContent = `Challenge ${ch.step}`;
    if (titleEl) titleEl.textContent = ch.title;
    if (promptEl) promptEl.textContent = promptText;
    if (statusEl) statusEl.textContent = statusText;
  }

  function finishSolved() {
    const solved = activeChallenge;
    close();
    if (solved && onSolved) onSolved(solved);
  }

  function open(ch) {
    if (!modal || !bodyEl || !ch) return;
    close();
    activeChallenge = ch;
    bodyEl.innerHTML = '';
    modal.hidden = false;

    switch (ch.puzzleType) {
      case 'seal-lock':
        renderRingAlignment(ch, ['♛ Crown', '⚜ Fleur', '🛡 Shield', '🗝 Key'], 0, 'Align all 3 gatehouse rings to ♛ Crown (keys 1, 2, 3 or tap).');
        break;
      case 'fountain-melody':
        renderFountainMelody(ch);
        break;
      case 'key-glyph':
        renderRingAlignment(ch, ['🗝 Key', '♛ Crown', '🌹 Rose', '📜 Scroll'], [0, 1, 0], 'Set the vault lock to [🗝 Key · ♛ Crown · 🗝 Key] (keys 1, 2, 3 or tap).', true);
        break;
      case 'letter-cipher':
        renderLetterCipher(ch);
        break;
      case 'mirror-bow':
        renderMirrorAwakening(ch);
        break;
      case 'garden-blooms':
        renderGardenBlooms(ch);
        break;
      case 'astrolabe':
        renderRingAlignment(ch, ['☀ Zenith', '☾ Dusk', '★ Nadir', '✧ Dawn'], 0, 'Align Sun, Moon & Star astrolabe rings to ☀ Zenith (keys 1, 2, 3 or tap).');
        break;
      case 'pier-bell':
        renderPierBell(ch);
        break;
      case 'gazebo-finale':
        renderGazeboLanterns(ch);
        break;
      default:
        finishSolved();
    }
  }

  function attachKeyHandler(fn) {
    keyHandler = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
        return;
      }
      fn(e);
    };
    window.addEventListener('keydown', keyHandler);
  }

  // 1, 3, 7: Ring / Dial Alignment Puzzle
  function renderRingAlignment(ch, symbols, targetSpec, promptText, perRingTarget = false) {
    const targets = Array.isArray(targetSpec) ? targetSpec : [targetSpec, targetSpec, targetSpec];
    const current = [(targets[0] + 1) % symbols.length, (targets[1] + 2) % symbols.length, (targets[2] + 3) % symbols.length];

    setHeader(ch, promptText, 'Rotate each ring until the royal crest locks.');

    const grid = document.createElement('div');
    grid.className = 'puzzle-grid-3';

    const btns = current.map((val, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'puzzle-tile';
      const refresh = () => {
        const match = current[idx] === targets[idx];
        btn.classList.toggle('is-matched', match);
        btn.innerHTML = `<span class="tile-key">${idx + 1}</span><strong>${symbols[current[idx]]}</strong><span class="tile-sub">${perRingTarget ? `Target: ${symbols[targets[idx]]}` : match ? 'Aligned' : 'Rotate'}</span>`;
      };
      const step = () => {
        current[idx] = (current[idx] + 1) % symbols.length;
        audio?.playStep();
        refresh();
        if (current.every((v, i) => v === targets[i])) {
          if (statusEl) statusEl.textContent = 'Crest aligned!';
          setTimeout(finishSolved, 260);
        }
      };
      btn.addEventListener('click', step);
      refresh();
      grid.appendChild(btn);
      return { step };
    });

    bodyEl.appendChild(grid);

    attachKeyHandler((e) => {
      if (e.key === '1') { e.preventDefault(); btns[0].step(); }
      if (e.key === '2') { e.preventDefault(); btns[1].step(); }
      if (e.key === '3') { e.preventDefault(); btns[2].step(); }
    });
  }

  // 2: Courtyard Fountain Melody (3-step sequence)
  function renderFountainMelody(ch) {
    const notes = [
      { label: '💧 Ripple', freq: 523.25 },
      { label: '✨ Mist', freq: 659.25 },
      { label: '🌿 Basin', freq: 783.99 },
      { label: '🔔 Chime', freq: 987.77 }
    ];
    const sequence = [0, 2, 1];
    let userStep = 0;
    let playingDemo = true;

    setHeader(ch, 'Watch & listen to the 3 fountain chimes, then repeat using keys 1–4 or tap.', 'Listening...');

    const grid = document.createElement('div');
    grid.className = 'puzzle-grid-2';

    const noteBtns = notes.map((n, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'puzzle-tile';
      btn.innerHTML = `<span class="tile-key">${idx + 1}</span><strong>${n.label}</strong>`;
      btn.addEventListener('click', () => handlePick(idx));
      grid.appendChild(btn);
      return btn;
    });

    bodyEl.appendChild(grid);

    function flashBtn(idx) {
      const btn = noteBtns[idx];
      if (!btn) return;
      btn.classList.add('is-matched');
      audio?.playEmoteChord();
      setTimeout(() => btn.classList.remove('is-matched'), 360);
    }

    function playDemo() {
      playingDemo = true;
      userStep = 0;
      if (statusEl) statusEl.textContent = 'Watch the glowing petals...';
      sequence.forEach((seqIdx, step) => {
        setTimeout(() => {
          flashBtn(seqIdx);
          if (step === sequence.length - 1) {
            setTimeout(() => {
              playingDemo = false;
              if (statusEl) statusEl.textContent = 'Your turn! Repeat the 3-note sequence.';
            }, 420);
          }
        }, 450 + step * 560);
      });
    }

    function handlePick(idx) {
      if (playingDemo) return;
      flashBtn(idx);
      if (idx === sequence[userStep]) {
        userStep += 1;
        if (userStep >= sequence.length) {
          if (statusEl) statusEl.textContent = 'Fountain melody harmonized!';
          setTimeout(finishSolved, 300);
        } else if (statusEl) {
          statusEl.textContent = `Note ${userStep} / ${sequence.length} matched!`;
        }
      } else {
        if (statusEl) statusEl.textContent = 'Mismatch — watch the fountain sequence again.';
        setTimeout(playDemo, 600);
      }
    }

    playDemo();

    attachKeyHandler((e) => {
      if (['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        handlePick(Number(e.key) - 1);
      }
    });
  }

  // 4: Wax-Sealed Letter Cipher
  function renderLetterCipher(ch) {
    const words = [
      { word: 'Mirror', correct: true },
      { word: 'Dungeon', correct: false },
      { word: 'Roses', correct: true },
      { word: 'Winter', correct: false },
      { word: 'Garden', correct: true },
      { word: 'Moat', correct: false }
    ];
    const picked = new Set();

    setHeader(
      ch,
      'Clue: "Look into the gilded ___ and follow the ___ into the Secret ___." Select the 3 missing words (keys 1–6 or tap).',
      '0 / 3 cipher words selected'
    );

    const grid = document.createElement('div');
    grid.className = 'puzzle-grid-3';

    const btns = words.map((w, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'puzzle-tile';
      btn.innerHTML = `<span class="tile-key">${idx + 1}</span><strong>${w.word}</strong>`;
      const toggle = () => {
        if (picked.has(idx)) {
          picked.delete(idx);
          btn.classList.remove('is-matched');
        } else {
          picked.add(idx);
          btn.classList.add('is-matched');
        }
        audio?.playStep();
        if (statusEl) statusEl.textContent = `${picked.size} / 3 cipher words selected`;
        if (picked.size === 3) {
          const allRight = Array.from(picked).every((i) => words[i].correct);
          if (allRight) {
            if (statusEl) statusEl.textContent = 'Parchment decoded!';
            setTimeout(finishSolved, 280);
          } else {
            if (statusEl) statusEl.textContent = 'Not quite — re-read the stained-glass clue.';
            setTimeout(() => {
              picked.clear();
              btns.forEach((b) => b.el.classList.remove('is-matched'));
            }, 450);
          }
        }
      };
      btn.addEventListener('click', toggle);
      grid.appendChild(btn);
      return { el: btn, toggle };
    });

    bodyEl.appendChild(grid);

    attachKeyHandler((e) => {
      if (['1', '2', '3', '4', '5', '6'].includes(e.key)) {
        e.preventDefault();
        btns[Number(e.key) - 1].toggle();
      }
    });
  }

  // 5: Ornate Mirror Awakening
  function renderMirrorAwakening(ch) {
    setHeader(
      ch,
      'Your reflection shimmers inside the Ornate Gilded Mirror. Perform a Royal Bow / Curtsy (B or Enter) to awaken its blessing.',
      'Waiting for your Royal Bow / Curtsy...'
    );

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'puzzle-primary-btn';
    btn.textContent = 'Bow / Curtsy Before the Mirror (B / Enter)';
    const perform = () => {
      audio?.playKeepsakeChord();
      if (statusEl) statusEl.textContent = 'The mirror glows with golden light!';
      setTimeout(finishSolved, 350);
    };
    btn.addEventListener('click', perform);
    bodyEl.appendChild(btn);

    attachKeyHandler((e) => {
      if (e.key === 'b' || e.key === 'B' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        perform();
      }
    });
  }

  // 6: Secret Garden Blooms Sequence
  function renderGardenBlooms(ch) {
    const blooms = [
      { id: 0, label: '🌹 Crimson Rose' },
      { id: 1, label: '🪻 Moonlight Lavender' },
      { id: 2, label: '🤍 White Camellia' }
    ];
    let step = 0;
    setHeader(
      ch,
      'Arrange the 3 Secret Garden blooms at the birdbath in order: 1. Crimson Rose → 2. Moonlight Lavender → 3. White Camellia.',
      'Step 1 / 3: Select Crimson Rose'
    );

    const grid = document.createElement('div');
    grid.className = 'puzzle-grid-3';

    const btns = blooms.map((b, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'puzzle-tile';
      btn.innerHTML = `<span class="tile-key">${idx + 1}</span><strong>${b.label}</strong>`;
      const pick = () => {
        if (idx === step) {
          btn.classList.add('is-matched');
          audio?.playEmoteChord();
          step += 1;
          if (step >= blooms.length) {
            if (statusEl) statusEl.textContent = 'Bouquet blessed at the birdbath!';
            setTimeout(finishSolved, 280);
          } else if (statusEl) {
            statusEl.textContent = `Step ${step + 1} / 3: Select ${blooms[step].label}`;
          }
        } else {
          step = 0;
          btns.forEach((x) => x.el.classList.remove('is-matched'));
          if (statusEl) statusEl.textContent = 'Wrong order — start with Crimson Rose!';
        }
      };
      btn.addEventListener('click', pick);
      grid.appendChild(btn);
      return { el: btn, pick };
    });

    bodyEl.appendChild(grid);

    attachKeyHandler((e) => {
      if (['1', '2', '3'].includes(e.key)) {
        e.preventDefault();
        btns[Number(e.key) - 1].pick();
      }
    });
  }

  // 8: Pier Harbor Bell (3 rings)
  function renderPierBell(ch) {
    let rings = 0;
    setHeader(ch, 'Ring the Alpine Pier Bell 3 times (Space, Enter, or tap) to signal across the lake.', '0 / 3 bell rings');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'puzzle-primary-btn';
    btn.textContent = '🔔 Ring Pier Bell (Space / Enter)';
    const ring = () => {
      rings += 1;
      audio?.playGateChime();
      if (statusEl) statusEl.textContent = `${rings} / 3 bell rings echoed across the water`;
      if (rings >= 3) {
        setTimeout(finishSolved, 260);
      }
    };
    btn.addEventListener('click', ring);
    bodyEl.appendChild(btn);

    attachKeyHandler((e) => {
      if (e.key === ' ' || e.key === 'Enter' || e.key === '1') {
        e.preventDefault();
        ring();
      }
    });
  }

  // 9: Gazebo 4 Cardinal Lanterns
  function renderGazeboLanterns(ch) {
    const dirs = ['North ✦', 'East ✦', 'South ✦', 'West ✦'];
    const lit = [false, false, false, false];
    setHeader(ch, 'Ignite all 4 Sovereign Lanterns around the Moonlight Gazebo (keys 1–4 or tap).', '0 / 4 lanterns lit');

    const grid = document.createElement('div');
    grid.className = 'puzzle-grid-2';

    const btns = dirs.map((d, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'puzzle-tile';
      btn.innerHTML = `<span class="tile-key">${idx + 1}</span><strong>${d}</strong>`;
      const ignite = () => {
        if (lit[idx]) return;
        lit[idx] = true;
        btn.classList.add('is-matched');
        audio?.playEmoteChord();
        const count = lit.filter(Boolean).length;
        if (statusEl) statusEl.textContent = `${count} / 4 lanterns lit`;
        if (count === 4) {
          setTimeout(finishSolved, 320);
        }
      };
      btn.addEventListener('click', ignite);
      grid.appendChild(btn);
      return { ignite };
    });

    bodyEl.appendChild(grid);

    attachKeyHandler((e) => {
      if (['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        btns[Number(e.key) - 1].ignite();
      }
    });
  }

  return {
    open,
    close,
    isOpen: () => Boolean(modal && !modal.hidden)
  };
}
