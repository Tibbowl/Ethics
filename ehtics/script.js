/* ============================================================
   RIPPLE OF CHOICES — script.js
   Base site logic + Smoking Cost Calculator Enhancement
   ============================================================ */

'use strict';

/* ════════════════════════════════════════════════════════════
   1. SCROLL ANIMATION OBSERVER
   ════════════════════════════════════════════════════════════ */
const animObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                animObserver.unobserve(entry.target);
            }
        });
    },
    { threshold: 0.12 }
);
document.querySelectorAll('.animate-on-scroll').forEach(el => animObserver.observe(el));


/* ════════════════════════════════════════════════════════════
   2. THEME TOGGLE
   ════════════════════════════════════════════════════════════ */
const themeBtn = document.getElementById('theme-toggle');
const setTheme = (light) => {
    document.body.classList.toggle('light-mode', light);
    localStorage.setItem('theme', light ? 'light' : 'dark');
    if (themeBtn) themeBtn.textContent = light ? '🌙 Dark' : '☀️ Light';
};
if (themeBtn) {
    const saved = localStorage.getItem('theme');
    setTheme(saved === 'light');
    themeBtn.addEventListener('click', () => setTheme(!document.body.classList.contains('light-mode')));
}


/* ════════════════════════════════════════════════════════════
   3. PLEDGE BUTTON
   ════════════════════════════════════════════════════════════ */
const pledgeBtn = document.getElementById('pledge-btn');
const pledgeMsg = document.getElementById('pledge-msg');
if (pledgeBtn && pledgeMsg) {
    pledgeBtn.addEventListener('click', () => {
        pledgeMsg.classList.add('show');
        pledgeBtn.textContent = '✅ Pledged!';
        pledgeBtn.disabled = true;
        pledgeBtn.style.opacity = '0.6';
    });
}


/* ════════════════════════════════════════════════════════════
   4. DECISION GAME / SIMULATOR
   ════════════════════════════════════════════════════════════ */
const scenarios = [
    {
        text: "It's 11 PM. You have an exam tomorrow. What do you do?",
        choices: [
            { text: "📚 Study for 2 more hours", outcome: "You ace the exam. One good night leads to a better week." },
            { text: "📱 Scroll social media until 2 AM", outcome: "Fatigue sets in. Small choices add up over time." }
        ]
    },
    {
        text: "A friend offers you a cigarette at a party. You feel stressed.",
        choices: [
            { text: "🚭 Politely decline, grab a juice", outcome: "You protect your lungs and your future self thanks you." },
            { text: "🚬 Take it, just this once", outcome: '"Just once" is how every habit begins. The ripple starts now.' }
        ]
    },
    {
        text: "You\'re feeling overwhelmed with life. What\'s your go-to relief?",
        choices: [
            { text: "🎧 Listen to music / go for a walk", outcome: "Healthy coping builds resilience over time." },
            { text: "🍺 Drink or smoke to unwind", outcome: "Temporary relief, long-term damage. The cycle deepens." }
        ]
    }
];

let currentScenario = 0;
const gameContainer = document.getElementById('game-container');

function renderScenario() {
    if (!gameContainer) return;
    if (currentScenario >= scenarios.length) {
        gameContainer.innerHTML = `
            <div style="text-align:center; padding: 32px;">
                <div style="font-size:3rem; margin-bottom:16px;">🌊</div>
                <h3 style="margin-bottom:12px;">You've seen the ripples.</h3>
                <p style="color:var(--text-muted); margin-bottom:28px;">Every choice you make sends waves into your future. Choose wisely.</p>
                <button class="btn btn-primary" onclick="resetGame()">Play Again</button>
            </div>`;
        return;
    }
    const s = scenarios[currentScenario];
    gameContainer.innerHTML = `
        <div style="text-align:left; max-width:600px; margin:0 auto;">
            <p style="font-size:0.8rem;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:var(--text-muted);margin-bottom:14px;">
                Scenario ${currentScenario + 1} of ${scenarios.length}
            </p>
            <p style="font-size:1.15rem; font-weight:500; margin-bottom:28px;">${s.text}</p>
            <div style="display:flex; flex-direction:column; gap:14px;">
                ${s.choices.map((c, i) => `
                    <button class="btn" style="background:var(--card-bg);border:1px solid var(--card-border);text-align:left;border-radius:12px;padding:18px 24px;font-size:1rem;"
                        onclick="showOutcome(${i})">
                        ${c.text}
                    </button>`).join('')}
            </div>
            <div id="outcome-box" style="display:none;margin-top:24px;padding:20px 24px;background:var(--bg-color);border-radius:12px;border:1px solid var(--card-border);"></div>
        </div>`;
}

function showOutcome(choiceIndex) {
    const s = scenarios[currentScenario];
    const box = document.getElementById('outcome-box');
    if (!box) return;
    box.style.display = 'block';
    box.innerHTML = `
        <p style="margin-bottom:16px;">${s.choices[choiceIndex].outcome}</p>
        <button class="btn btn-primary" onclick="nextScenario()" style="padding:12px 28px;font-size:0.95rem;">
            ${currentScenario < scenarios.length - 1 ? 'Next Scenario →' : 'See the Ripple 🌊'}
        </button>`;
    document.querySelectorAll('#game-container button:not(#outcome-box button)').forEach(b => b.disabled = true);
}

function nextScenario() { currentScenario++; renderScenario(); }
function resetGame() { currentScenario = 0; renderScenario(); }

renderScenario();


/* ════════════════════════════════════════════════════════════
   5. SMOKING COST CALCULATOR — CORE LOGIC
   ════════════════════════════════════════════════════════════ */

/* ── Utility: animated count-up ── */
function countUp(element, target, duration = 1200, prefix = '₹') {
    const start = performance.now();
    const startVal = 0;

    function update(time) {
        const elapsed = time - start;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(startVal + eased * (target - startVal));
        element.textContent = prefix + formatINR(current);
        if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
}

/* ── Utility: format number as Indian system ── */
function formatINR(num) {
    if (num >= 10000000) return (num / 10000000).toFixed(2) + ' Cr';
    if (num >= 100000) return (num / 100000).toFixed(2) + ' L';
    return num.toLocaleString('en-IN');
}

/* ── Utility: raw number count-up (for bars) ── */
function countUpRaw(el, target, duration = 900) {
    const start = performance.now();
    function update(time) {
        const p = Math.min((time - start) / duration, 1);
        const e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(e * target).toLocaleString('en-IN') + '/yr';
        if (p < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
}

/* ── Calculations ── */
function calculateCosts(cigsPerDay, costPerCig) {
    const daily = cigsPerDay * costPerCig;
    const monthly = daily * 30;
    const yearly = daily * 365;
    return { daily, monthly, yearly };
}

/* ── Constants ── */
const ANNUAL_INCOME = 300000;   // ₹3L reference income
const WORLD_AVG_CIGS = 1100;
const INDIA_AVG_CIGS = 600;

/* ── Alternatives data ── */
const ALTERNATIVES = [
    { icon: '📱', name: 'Smartphones', price: 15000 },
    { icon: '✈️', name: 'Goa Trips', price: 12000 },
    { icon: '🏋️', name: 'Gym Memberships', price: 8000 },
    { icon: '🎓', name: 'Online Courses', price: 2500 },
    { icon: '📚', name: 'Books', price: 400 },
    { icon: '🎮', name: 'Gaming Consoles', price: 40000 },
    { icon: '🍕', name: 'Restaurant Meals', price: 600 },
    { icon: '💻', name: 'Laptops', price: 55000 },
];

/* ── Sync sliders ↔ number inputs ── */
function syncInputs(sliderId, inputId, min, max) {
    const slider = document.getElementById(sliderId);
    const input = document.getElementById(inputId);
    if (!slider || !input) return;

    // Update gradient fill on slider
    const updateSliderFill = (val) => {
        const pct = ((val - min) / (max - min)) * 100;
        slider.style.background = `linear-gradient(to right, var(--burn-orange) ${pct}%, var(--card-border) ${pct}%)`;
    };

    slider.addEventListener('input', () => {
        input.value = slider.value;
        updateSliderFill(slider.value);
    });
    input.addEventListener('input', () => {
        const v = Math.max(min, Math.min(max, parseInt(input.value) || min));
        slider.value = v;
        input.value = v;
        updateSliderFill(v);
    });

    updateSliderFill(slider.value);
}

syncInputs('cigs-slider', 'cigs-per-day', 1, 60);
syncInputs('cost-slider', 'cost-per-cig', 5, 100);


/* ── FEATURE 1: Render Money Burn ── */
function renderBurn(yearly, daily, monthly) {
    // Count-up the stat displays
    const elDaily = document.getElementById('daily-burn');
    const elMonthly = document.getElementById('monthly-burn');
    const elYearly = document.getElementById('yearly-burn');

    countUp(elDaily, daily, 900);
    countUp(elMonthly, monthly, 1050);
    countUp(elYearly, yearly, 1200);

    // Wallet bar
    const walletPct = Math.min((yearly / ANNUAL_INCOME) * 100, 100);
    const walletBar = document.getElementById('wallet-bar');
    const walletText = document.getElementById('wallet-percent-text');
    if (walletBar) setTimeout(() => { walletBar.style.width = walletPct.toFixed(1) + '%'; }, 200);
    if (walletText) setTimeout(() => { walletText.textContent = walletPct.toFixed(1) + '% of avg income gone'; }, 300);

    // Coin rain animation
    spawnCoins();
}

function spawnCoins() {
    const container = document.getElementById('coin-rain');
    if (!container) return;
    container.innerHTML = '';
    const coins = ['💸', '🪙', '💰', '💵'];
    for (let i = 0; i < 18; i++) {
        const coin = document.createElement('span');
        coin.className = 'coin';
        coin.textContent = coins[Math.floor(Math.random() * coins.length)];
        coin.style.left = Math.random() * 95 + '%';
        coin.style.top = Math.random() * 60 + '%';
        coin.style.fontSize = (1 + Math.random()) + 'rem';
        coin.style.animationDuration = (0.8 + Math.random() * 1.2) + 's';
        coin.style.animationDelay = (Math.random() * 1.5) + 's';
        container.appendChild(coin);
    }
}


/* ── FEATURE 2: Social Comparison ── */
function renderComparison(cigsPerDay) {
    const userYearly = cigsPerDay * 365;
    const maxCigs = Math.max(userYearly, WORLD_AVG_CIGS, INDIA_AVG_CIGS);

    const youBarEl = document.getElementById('you-bar');
    const worldBarEl = document.getElementById('world-bar');
    const indiaBarEl = document.getElementById('india-bar');
    const youCountEl = document.getElementById('you-count');
    const verdictEl = document.getElementById('compare-verdict');

    if (youBarEl) setTimeout(() => { youBarEl.style.width = ((userYearly / maxCigs) * 100) + '%'; }, 300);
    if (worldBarEl) setTimeout(() => { worldBarEl.style.width = ((WORLD_AVG_CIGS / maxCigs) * 100) + '%'; }, 450);
    if (indiaBarEl) setTimeout(() => { indiaBarEl.style.width = ((INDIA_AVG_CIGS / maxCigs) * 100) + '%'; }, 600);
    if (youCountEl) countUpRaw(youCountEl, userYearly, 900);

    // Verdict
    if (!verdictEl) return;
    verdictEl.className = 'compare-verdict';
    if (userYearly <= INDIA_AVG_CIGS) {
        verdictEl.classList.add('verdict-green');
        verdictEl.textContent = `✅ You smoke ${userYearly} cigarettes/year — below both averages. But any amount carries risk.`;
    } else if (userYearly <= WORLD_AVG_CIGS) {
        verdictEl.classList.add('verdict-yellow');
        verdictEl.textContent = `⚠️ You smoke ${userYearly.toLocaleString('en-IN')} cigarettes/year — above India's average but near the global average.`;
    } else {
        const times = (userYearly / WORLD_AVG_CIGS).toFixed(1);
        verdictEl.classList.add('verdict-red');
        verdictEl.textContent = `🚨 You smoke ${userYearly.toLocaleString('en-IN')} cigarettes/year — ${times}× more than the global average. The damage is compounding.`;
    }
}


/* ── FEATURE 3: Alternatives ── */
function renderAlternatives(yearly) {
    const grid = document.getElementById('alt-cards');
    if (!grid) return;
    grid.innerHTML = '';

    ALTERNATIVES.forEach(item => {
        const count = (yearly / item.price);
        const displayCount = count >= 100 ? Math.round(count) : count >= 10 ? count.toFixed(1) : count.toFixed(2);
        const card = document.createElement('div');
        card.className = 'alt-card animate-on-scroll';
        card.innerHTML = `
            <span class="alt-icon">${item.icon}</span>
            <div class="alt-name">${item.name}</div>
            <div class="alt-count">${displayCount}</div>
            <div class="alt-unit">${count < 1 ? 'partial — still a missed chance' : count === 1 ? 'you could afford' : 'per year'}</div>
        `;
        grid.appendChild(card);
        // Trigger observer for new elements
        animObserver.observe(card);
        setTimeout(() => card.classList.add('visible'), 50);
    });
}


/* ── FEATURE 4: Life Projection ── */
function renderProjection(yearly) {
    const amt1 = document.getElementById('proj-amt-1');
    const amt5 = document.getElementById('proj-amt-5');
    const amt10 = document.getElementById('proj-amt-10');

    if (amt1) countUp(amt1, yearly, 800);
    if (amt5) countUp(amt5, yearly * 5, 1000);
    if (amt10) countUp(amt10, yearly * 10, 1200);

    // Animate progress bars
    setTimeout(() => {
        document.querySelectorAll('.proj-bar-inner').forEach(b => b.classList.add('animate'));
    }, 400);
}


/* ── MAIN CALCULATE HANDLER ── */
document.getElementById('calculate-btn')?.addEventListener('click', () => {
    const cigsPerDay = parseInt(document.getElementById('cigs-per-day')?.value) || 1;
    const costPerCig = parseFloat(document.getElementById('cost-per-cig')?.value) || 1;

    if (cigsPerDay < 1 || costPerCig < 1) return;

    const { daily, monthly, yearly } = calculateCosts(cigsPerDay, costPerCig);

    // Show results block
    const resultsEl = document.getElementById('calc-results');
    if (!resultsEl) return;
    resultsEl.classList.remove('hidden');

    // Smooth scroll into view
    setTimeout(() => {
        resultsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);

    // Re-observe animate-on-scroll inside results
    resultsEl.querySelectorAll('.animate-on-scroll').forEach(el => {
        el.classList.remove('visible');
        animObserver.observe(el);
    });

    // Render each feature
    renderBurn(yearly, daily, monthly);
    renderComparison(cigsPerDay);
    renderAlternatives(yearly);
    renderProjection(yearly);
});