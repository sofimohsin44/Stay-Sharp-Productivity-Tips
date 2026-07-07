// =====================================================
// script.js — Stay Sharp: Productivity Tips (v2)
// =====================================================



// ─────────────────────────────────────────────────────
// 1. DATA
// Each tip has a `text` and a `category` label.
// The category drives the badge inside the card.
// Add more objects to this array freely — the dots,
// counter, and randomiser all adapt automatically.
// ─────────────────────────────────────────────────────
const tips = [
  {
    text: "Work in focused 25-minute sprints, then take a 5-minute break. Short, intense bursts beat long, unfocused hours — every single time.",
    category: "🎯 Focus"
  },
  {
    text: "Write down your three Most Important Tasks each morning. If you accomplish only those three things, the day is still a win.",
    category: "📝 Planning"
  },
  {
    text: "Silence all non-essential notifications during deep work. Every interruption costs an average of 23 minutes of full recovery time.",
    category: "🔕 Distraction"
  },
  {
    text: "Eat the frog first — tackle your hardest or most dreaded task before anything else, while your willpower is still at its peak.",
    category: "💪 Mindset"
  },
  {
    text: "Use the two-minute rule: if a task takes less than two minutes, do it immediately instead of adding it to your to-do list.",
    category: "⚡ Quick Wins"
  },
  {
    text: "Batch similar tasks together. Answering all your emails in one focused block is far more efficient than switching between tasks all day.",
    category: "🗂️ Organisation"
  },
  {
    text: "Keep a 'done list' alongside your to-do list. Seeing everything you've accomplished builds momentum and reveals your real progress.",
    category: "✅ Motivation"
  },
  {
    text: "Plan tomorrow the night before. A 10-minute end-of-day review and quick plan saves 30–60 minutes of morning drift.",
    category: "📝 Planning"
  },
  {
    text: "Protect your calendar like a budget. Every 'yes' to something unimportant is a 'no' to something that actually matters.",
    category: "📅 Time"
  },
  {
    text: "Write tasks as 'I will [action] at [time] in [place].' Implementation intentions dramatically increase follow-through rates.",
    category: "🎯 Focus"
  },
  {
    text: "Take real breaks — step away from screens completely. Brief mental rest restores focus and prevents decision fatigue from setting in.",
    category: "🧘 Wellbeing"
  },
  {
    text: "Single-task deliberately. Multitasking reduces the quality of every task involved and increases total time spent by up to 40%.",
    category: "⚡ Quick Wins"
  },
];


// ─────────────────────────────────────────────────────
// 2. STATE
// ─────────────────────────────────────────────────────
let currentIndex = -1;      // index of the tip currently on screen
let seenSet      = new Set(); // tracks which tips have been shown


// ─────────────────────────────────────────────────────
// 3. DOM REFERENCES
// ─────────────────────────────────────────────────────
const card         = document.getElementById('card');
const badge        = document.getElementById('badge');
const tipCount     = document.getElementById('tipCount');
const tipText      = document.getElementById('tipText');
const progressDots = document.getElementById('progressDots');
const nextBtn      = document.getElementById('nextBtn');


// ─────────────────────────────────────────────────────
// 4. BUILD PROGRESS DOTS
// Creates one <button> dot per tip and appends them to
// the #progressDots container. Built once on page load.
// ─────────────────────────────────────────────────────
function buildDots() {
  progressDots.innerHTML = '';

  tips.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.classList.add('dot');
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Tip ${i + 1}`);
    dot.dataset.index = i;

    // Clicking a dot jumps directly to that tip
    dot.addEventListener('click', () => showTip(i));

    progressDots.appendChild(dot);
  });
}


// ─────────────────────────────────────────────────────
// 5. UPDATE DOTS
// Syncs dot visual states with the current index and
// the seenSet. Called every time a new tip is shown.
// ─────────────────────────────────────────────────────
function updateDots(index) {
  const dots = progressDots.querySelectorAll('.dot');

  dots.forEach((dot, i) => {
    dot.classList.remove('active', 'seen');

    if (i === index) {
      dot.classList.add('active');
      dot.setAttribute('aria-selected', 'true');
    } else {
      dot.setAttribute('aria-selected', 'false');
      if (seenSet.has(i)) dot.classList.add('seen');
    }
  });
}


// ─────────────────────────────────────────────────────
// 6. PICK A RANDOM INDEX
// Returns a random index different from currentIndex.
// Re-rolls until it finds a new one.
// ─────────────────────────────────────────────────────
function getRandomIndex() {
  if (tips.length === 1) return 0;

  let idx;
  do {
    idx = Math.floor(Math.random() * tips.length);
  } while (idx === currentIndex);

  return idx;
}


// ─────────────────────────────────────────────────────
// 7. SHOW TIP (core logic)
// Accepts a target index. If -1, picks a random one.
// Animation flow:
//   1. Disable button → prevent double-click
//   2. Add .fade-out → card slides & fades out (CSS)
//   3. setTimeout matches the CSS transition duration
//   4. Swap DOM content while card is invisible
//   5. Remove .fade-out → card fades back in (CSS)
//   6. Re-enable button after the fade-in completes
// ─────────────────────────────────────────────────────
function showTip(targetIndex = -1) {
  nextBtn.disabled = true;

  // Step 1 — trigger CSS fade-out
  card.classList.add('fade-out');

  setTimeout(() => {
    // Decide which tip to show
    const index = targetIndex === -1 ? getRandomIndex() : targetIndex;
    currentIndex = index;
    seenSet.add(index);

    const tip = tips[index];

    // Pad the number to two digits (01, 02 … 12)
    const padded = String(index + 1).padStart(2, '0');
    tipCount.textContent = `${padded} / ${String(tips.length).padStart(2, '0')}`;

    badge.textContent   = tip.category;
    tipText.textContent = tip.text;

    // Sync progress dots
    updateDots(index);

    // Step 2 — trigger CSS fade-in
    card.classList.remove('fade-out');

    // Re-enable button once fade-in finishes
    setTimeout(() => { nextBtn.disabled = false; }, 340);

  }, 300); // ← must match the CSS transition duration on .card
}


// ─────────────────────────────────────────────────────
// 8. KEYBOARD SUPPORT
// Pressing Space shows the next tip — same as clicking
// the button. Ignores Space presses inside inputs.
// ─────────────────────────────────────────────────────
document.addEventListener('keydown', (e) => {
  const tag = document.activeElement.tagName;
  if (e.code === 'Space' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
    e.preventDefault();        // prevent page scroll
    if (!nextBtn.disabled) showTip();
  }
});


// ─────────────────────────────────────────────────────
// 9. BUTTON CLICK LISTENER
// ─────────────────────────────────────────────────────
nextBtn.addEventListener('click', () => showTip());


// ─────────────────────────────────────────────────────
// 10. INIT — runs on page load
// Builds the dots, then shows the first random tip.
// ─────────────────────────────────────────────────────
(function init() {
  buildDots();

  // Show the first tip immediately — no fade-in needed on
  // first load so skip the animation for a clean start.
  const index = getRandomIndex();
  currentIndex = index;
  seenSet.add(index);

  const tip = tips[index];
  const padded = String(index + 1).padStart(2, '0');

  tipCount.textContent = `${padded} / ${String(tips.length).padStart(2, '0')}`;
  badge.textContent    = tip.category;
  tipText.textContent  = tip.text;

  updateDots(index);
})();