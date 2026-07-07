/**
 * Akhirah Rewards - Core Logic
 * Strictly adheres to authentic Islamic sources. English Only.
 * Features strict segregation between Islamic Hasanat and Gamification (App XP).
 */

// --- 1. State Management & Gamification ---
let currentTheme = localStorage.getItem('theme') || 'dark';
let activeFilter = 'all';
let appXP = parseInt(localStorage.getItem('appXP')) || 0;

// --- 2. Database of Authentic Deeds ---
const deedsDB = [
    {
        id: "salah",
        type: "hadith",
        tags: ["daily", "prayer"],
        title: "Five Daily Prayers",
        desc: "The foundation of faith and daily connection with Allah.",
        reward: "The five daily prayers erase sins committed between them when major sins are avoided.",
        arabic: "الصَّلَوَاتُ الْخَمْسُ... مُكَفِّرَاتٌ مَا بَيْنَهُنَّ إِذَا اجْتَنَبَ الْكَبَائِرَ",
        evidence: "Sahih Muslim (233)",
        grade: "Sahih",
        tip: "Pray in congregation to multiply the reward by 27."
    },
    {
        id: "quran",
        type: "hadith",
        tags: ["daily", "quran", "recitation"],
        title: "Reciting the Qur'an",
        desc: "Reading the words of Allah.",
        reward: "Whoever recites a letter from the Book of Allah, he will be credited with a good deed, and a good deed gets a ten-fold reward.",
        arabic: "مَنْ قَرَأَ حَرْفًا مِنْ كِتَابِ اللَّهِ فَلَهُ بِهِ حَسَنَةٌ، وَالْحَسَنَةُ بِعَشْرِ أَمْثَالِهَا",
        evidence: "Jami' at-Tirmidhi (2910)",
        grade: "Hasan Sahih",
        tip: "Commit to reading at least one page daily."
    },
    {
        id: "harm",
        type: "hadith",
        tags: ["daily", "character", "society"],
        title: "Removing Harm from the Road",
        desc: "A simple act of civic duty and faith.",
        reward: "It is considered a branch of faith and a form of charity (Sadaqah).",
        arabic: "الإِيمَانُ بِضْعٌ وَسَبْعُونَ... وَأَدْنَاهَا إِمَاطَةُ الأَذَى عَنِ الطَّرِيقِ",
        evidence: "Sahih Muslim (35)",
        grade: "Sahih",
        tip: "Do this silently, seeking reward only from Allah."
    }
];

const dailyTrackerDeeds = [
    { id: "fajr", title: "Fajr Prayer" },
    { id: "dhuhr", title: "Dhuhr Prayer" },
    { id: "asr", title: "Asr Prayer" },
    { id: "maghrib", title: "Maghrib Prayer" },
    { id: "isha", title: "Isha Prayer" },
    { id: "quran_daily", title: "Read Qur'an" },
    { id: "dhikr", title: "Morning/Evening Dhikr" }
];

// --- 3. Initialization ---
document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    updateXPDisplay();
    renderCards(deedsDB);
    renderTracker();
    setupEventListeners();
});

function initTheme() {
    if (currentTheme === 'light') {
        document.body.classList.remove('dark-theme');
    } else {
        document.body.classList.add('dark-theme');
    }
}

function updateXPDisplay() {
    document.getElementById('xp-display').textContent = appXP.toLocaleString();
}

function addXP(amount) {
    appXP += amount;
    localStorage.setItem('appXP', appXP);
    updateXPDisplay();
}

// --- 4. Verified Reward Calculators ---
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function calculateQuran() {
    const input = document.getElementById('quran-letters');
    const resultBox = document.getElementById('quran-result');
    const letters = parseInt(input.value);

    if (isNaN(letters) || letters <= 0) return;

    const hasanat = letters * 10;
    
    resultBox.innerHTML = `
        Authentic Reward:<br>
        <span class="highlight">${formatNumber(hasanat)} hasanat</span>
        <span class="ref">Reference: Jami' at-Tirmidhi (2910)</span>
        <br>
        <span style="font-size: 0.8rem; color: var(--accent-gold);">🌟 App XP: +5 (Motivation only)</span>
    `;
    resultBox.classList.remove('hidden');
    addXP(5);
    input.value = '';
}

function calculateSteps() {
    const input = document.getElementById('mosque-steps');
    const resultBox = document.getElementById('mosque-result');
    const steps = parseInt(input.value);

    if (isNaN(steps) || steps <= 0) return;

    resultBox.innerHTML = `
        Authentic Reward for ${formatNumber(steps)} steps:<br>
        <span class="highlight">
            ${formatNumber(steps)} good deeds written<br>
            ${formatNumber(steps)} sins erased<br>
            ${formatNumber(steps)} ranks elevated
        </span>
        <span class="ref">Reference: Sahih Muslim (666)</span>
        <br>
        <span style="font-size: 0.8rem; color: var(--accent-gold);">🌟 App XP: +5 (Motivation only)</span>
    `;
    resultBox.classList.remove('hidden');
    addXP(5);
    input.value = '';
}

// --- 5. Dynamic Rendering ---
function renderCards(data) {
    const container = document.getElementById('cards-container');
    container.innerHTML = '';
    
    data.forEach(deed => {
        const card = document.createElement('div');
        card.className = 'glass-card';
        card.onclick = () => openModal(deed.id);
        
        card.innerHTML = `
            <div class="card-title">${deed.title}</div>
            <div class="card-desc">${deed.desc}</div>
            <div class="card-tags">${capitalize(deed.type)}</div>
        `;
        container.appendChild(card);
    });
}

function renderTracker() {
    const list = document.getElementById('tracker-list');
    list.innerHTML = '';
    
    dailyTrackerDeeds.forEach(item => {
        const isChecked = localStorage.getItem(`tracker_${item.id}`) === 'true';
        
        const div = document.createElement('div');
        div.className = 'tracker-item';
        div.innerHTML = `
            <input type="checkbox" id="chk_${item.id}" ${isChecked ? 'checked' : ''}>
            <label for="chk_${item.id}">${item.title}</label>
        `;
        list.appendChild(div);
        
        div.querySelector('input').addEventListener('change', (e) => {
            localStorage.setItem(`tracker_${item.id}`, e.target.checked);
            if (e.target.checked) addXP(10); // Award XP for checking an item
            checkTrackerCompletion();
        });
    });
    checkTrackerCompletion();
}

function checkTrackerCompletion() {
    const allChecked = dailyTrackerDeeds.every(item => localStorage.getItem(`tracker_${item.id}`) === 'true');
    const msg = document.getElementById('tracker-message');
    if (allChecked) {
        msg.classList.remove('hidden');
    } else {
        msg.classList.add('hidden');
    }
}

// --- 6. Modal Logic ---
function openModal(id) {
    const deed = deedsDB.find(d => d.id === id);
    if (!deed) return;

    const modalBody = document.getElementById('modal-body');

    modalBody.innerHTML = `
        <span style="display:inline-block; padding:0.25rem 0.5rem; background:rgba(245,158,11,0.1); color:var(--accent-gold); border-radius:6px; font-size:0.8rem; margin-bottom:1rem;">${deed.grade}</span>
        <h2 style="margin-bottom: 1rem;">${deed.title}</h2>
        
        <p style="margin-bottom: 1rem; color: var(--text-secondary);">${deed.desc}</p>
        
        <div style="background: rgba(16,185,129,0.1); padding: 1.5rem; border-radius: 12px; margin-bottom: 1.5rem;">
            <strong>Authentic Reward:</strong>
            <p style="font-size: 1.1rem; margin-top: 0.5rem; color: var(--accent-emerald);">"${deed.reward}"</p>
            <p style="margin-top: 1rem; font-size: 0.85rem; color: var(--text-secondary);">🌟 +10 App XP (Motivation only)</p>
        </div>

        ${deed.arabic ? `<div class="arabic-text">${deed.arabic}</div>` : ''}

        <div style="color: var(--text-secondary); font-size: 0.9rem; margin-top: 1.5rem; border-top: 1px solid var(--border-color); padding-top: 1rem;">
            <p><strong>Reference:</strong> ${deed.evidence}</p>
            <p><strong>Authenticity:</strong> ${deed.grade}</p>
            <p style="margin-top: 1rem;"><strong>Practical Tip:</strong> ${deed.tip}</p>
        </div>
    `;

    document.getElementById('reward-modal').classList.add('show');
    addXP(10); // Reward XP for reading a hadith
}

document.getElementById('close-modal').addEventListener('click', () => {
    document.getElementById('reward-modal').classList.remove('show');
});

document.getElementById('reward-modal').addEventListener('click', (e) => {
    if (e.target.id === 'reward-modal') {
        e.target.classList.remove('show');
    }
});

// --- 7. Search & Filtering ---
function filterData(query) {
    query = query.toLowerCase();
    return deedsDB.filter(deed => {
        const matchFilter = activeFilter === 'all' || deed.type === activeFilter || deed.tags.includes(activeFilter);
        const searchStr = `${deed.title} ${deed.desc} ${deed.tags.join(' ')}`.toLowerCase();
        const matchSearch = searchStr.includes(query);
        return matchFilter && matchSearch;
    });
}

document.getElementById('search-bar').addEventListener('input', (e) => {
    renderCards(filterData(e.target.value));
});

document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        activeFilter = e.target.getAttribute('data-filter');
        renderCards(filterData(document.getElementById('search-bar').value));
    });
});

// --- 8. Event Listeners ---
function setupEventListeners() {
    document.getElementById('theme-toggle').addEventListener('click', () => {
        currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
        localStorage.setItem('theme', currentTheme);
        initTheme();
    });
}

window.scrollToSection = function(id) {
    document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
};

// --- Utilities ---
function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}