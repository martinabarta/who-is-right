let BIN_ID = localStorage.getItem("battle_bin_id") || "";
let API_KEY = localStorage.getItem("battle_api_key") || "";

let appData = {
    p1Name: "Martina",
    p2Name: "Lorenzo",
    p1Icon: "👑",
    p2Icon: "🦖",
    battles: []
};

// Aggiungi questi riferimenti DOM accanto agli altri
const p1IconInput = document.getElementById("p1-icon-input");
const p2IconInput = document.getElementById("p2-icon-input");
const p1DisplayIcon = document.getElementById("p1-display-icon");
const p2DisplayIcon = document.getElementById("p2-display-icon");

// DOM Elements
const configBtn = document.getElementById("config-btn");
const settingsPanel = document.getElementById("settings-panel");
const saveConfigBtn = document.getElementById("save-config");
const binInput = document.getElementById("bin-id");
const keyInput = document.getElementById("api-key");
const p1NameInput = document.getElementById("p1-name-input");
const p2NameInput = document.getElementById("p2-name-input");
const introCard = document.getElementById("intro-card");

const p1ScoreEl = document.getElementById("p1-score");
const p2ScoreEl = document.getElementById("p2-score");
const p1DisplayName = document.getElementById("p1-display-name");
const p2DisplayName = document.getElementById("p2-display-name");
const nameTarget1 = document.querySelector(".name-target-1");
const nameTarget2 = document.querySelector(".name-target-2");

const barP1 = document.getElementById("bar-p1");
const barP2 = document.getElementById("bar-p2");

const reasonInput = document.getElementById("reason-input");
const battleDateInput = document.getElementById("battle-date");
const btnP1 = document.getElementById("btn-p1");
const btnP2 = document.getElementById("btn-p2");

const toggleHistoryBtn = document.getElementById("toggle-history");
const historyContainer = document.getElementById("history-container");
const historyArrow = document.getElementById("history-arrow");
const historyList = document.getElementById("history-list");

const tugPin = document.querySelector(".tug-pin");

// Imposta la data odierna come default nel calendario all'avvio
const oggiString = new Date().toISOString().split('T')[0];
battleDateInput.value = oggiString;

// Stato iniziale pannello config e intro
if(!BIN_ID || !API_KEY) {
    settingsPanel.classList.remove("hidden");
    introCard.classList.remove("hidden");
}

binInput.value = BIN_ID;
keyInput.value = API_KEY;

configBtn.addEventListener("click", () => {
    settingsPanel.classList.toggle("hidden");
});

saveConfigBtn.addEventListener("click", () => {
    BIN_ID = binInput.value.trim();
    API_KEY = keyInput.value.trim();
    
    appData.p1Name = p1NameInput.value.trim() || "Io";
    appData.p2Name = p2NameInput.value.trim() || "Lui";

    appData.p1Name = p1NameInput.value.trim() || "Io";
    appData.p2Name = p2NameInput.value.trim() || "Lui";
    appData.p1Icon = p1IconInput.value.trim() || "👑";
    appData.p2Icon = p2IconInput.value.trim() || "🦖";

    localStorage.setItem("battle_bin_id", BIN_ID);
    localStorage.setItem("battle_api_key", API_KEY);
    
    settingsPanel.classList.add("hidden");
    introCard.classList.add("hidden");
    saveData();
    updateUI();
});

// Toggle cronologia a scomparsa
toggleHistoryBtn.addEventListener("click", () => {
    historyContainer.classList.toggle("hidden");
    historyArrow.textContent = historyContainer.classList.contains("hidden") ? "▼" : "▲";
});

// Cloud Sync
async function loadData() {
    if (!BIN_ID || !API_KEY) return;
    try {
        const response = await fetch(`https://api.jsonbin.io/v3/b/${BIN_ID}/latest`, {
            headers: { "X-Master-Key": API_KEY }
        });
        const result = await response.json();
        appData = result.record;
        
        if(appData.p1Name) p1NameInput.value = appData.p1Name;
        if(appData.p2Name) p2NameInput.value = appData.p2Name;

        if(appData.p1Name) p1NameInput.value = appData.p1Name;
        if(appData.p2Name) p2NameInput.value = appData.p2Name;
        if(appData.p1Icon) p1IconInput.value = appData.p1Icon;
        if(appData.p2Icon) p2IconInput.value = appData.p2Icon;

        updateUI();
    } catch (error) {
        console.error("Errore caricamento:", error);
    }
}

async function saveData() {
    if (!BIN_ID || !API_KEY) return;
    try {
        await fetch(`https://api.jsonbin.io/v3/b/${BIN_ID}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "X-Master-Key": API_KEY
            },
            body: JSON.stringify(appData)
        });
    } catch (error) {
        console.error("Errore salvataggio:", error);
    }
}

// Aggiorna interfaccia
function updateUI() {
    const name1 = appData.p1Name || "Io";
    const name2 = appData.p2Name || "Lui";

    p1DisplayIcon.textContent = appData.p1Icon || "👑";
    p2DisplayIcon.textContent = appData.p2Icon || "🦖";

    p1DisplayName.textContent = name1;
    p2DisplayName.textContent = name2;
    nameTarget1.textContent = name1;
    nameTarget2.textContent = name2;

    let p1Wins = 0;
    let p2Wins = 0;

    appData.battles.forEach(b => {
        if (b.winner === 'p1') p1Wins++;
        if (b.winner === 'p2') p2Wins++;
    });

    p1ScoreEl.textContent = p1Wins;
    p2ScoreEl.textContent = p2Wins;

    // Tiro alla fune (barra + pallino dinamico)
    const total = p1Wins + p2Wins;
    const splitGradient = "linear-gradient(90deg, var(--p1-color) 50%, var(--p2-color) 50%)";

    if (total === 0) {
        barP1.style.width = "50%";
        barP2.style.width = "50%";
        tugPin.style.left = "50%";
        tugPin.style.backgroundImage = splitGradient;
    } else {
        const p1Percent = (p1Wins / total) * 100;
        barP1.style.width = `${p1Percent}%`;
        barP2.style.width = `${100 - p1Percent}%`;
        tugPin.style.left = `${p1Percent}%`;

        if (p1Wins > p2Wins) {
            tugPin.style.backgroundImage = "none";
            tugPin.style.backgroundColor = "var(--p1-color)";
        } else if (p2Wins > p1Wins) {
            tugPin.style.backgroundImage = "none";
            tugPin.style.backgroundColor = "var(--p2-color)";
        } else {
            tugPin.style.backgroundImage = splitGradient;
        }
    }

    // Cronologia raggruppata per giorno
    historyList.innerHTML = "";
    if (!appData.battles || appData.battles.length === 0) {
        historyList.innerHTML = `<p class="empty-msg">Nessuna discussione registrata... pace in corso! 🕊️</p>`;
        return;
    }

    // Raggruppa per data
    const grouped = {};
    appData.battles.forEach((b, index) => {
        b.originalIndex = index;
        const dateKey = b.dateOnly || "Oggi";
        if (!grouped[dateKey]) grouped[dateKey] = [];
        grouped[dateKey].push(b);
    });

    // Ordina le date in ordine cronologico inverso (dalla più recente alla più lontana)
    const sortedDateKeys = Object.keys(grouped).sort((a, b) => {
        // Converte stringhe gg/mm/aaaa in oggetti Date per il confronto
        const [dayA, monthA, yearA] = a.split('/');
        const [dayB, monthB, yearB] = b.split('/');
        return new Date(`${yearB}-${monthB}-${dayB}`) - new Date(`${yearA}-${monthA}-${dayA}`);
    });

    sortedDateKeys.forEach(date => {
        const battles = grouped[date];
        const dayGroup = document.createElement("div");
        dayGroup.className = "day-group";
        
        // Calcola chi ha vinto la giornata
        let dayP1 = 0;
        let dayP2 = 0;
        battles.forEach(b => {
            if (b.winner === 'p1') dayP1++;
            if (b.winner === 'p2') dayP2++;
        });

        let badgeHtml = "";
        if (dayP1 > dayP2) {
            badgeHtml = `<span class="day-winner-badge winner-p1">👑 Vince ${escapeHtml(name1)} (${dayP1}-${dayP2})</span>`;
        } else if (dayP2 > dayP1) {
            badgeHtml = `<span class="day-winner-badge winner-p2">👑 Vince ${escapeHtml(name2)} (${dayP2}-${dayP1})</span>`;
        } else {
            badgeHtml = `<span class="day-winner-badge day-tie">🤝 Pareggio (${dayP1}-${dayP2})</span>`;
        }

        const dayTitle = document.createElement("div");
        dayTitle.className = "day-title";
        dayTitle.innerHTML = `<span>📅 ${date}</span> ${badgeHtml}`;
        dayGroup.appendChild(dayTitle);

        battles.slice().reverse().forEach(b => {
            const winnerName = b.winner === 'p1' ? name1 : name2;
            const winnerClass = b.winner === 'p1' ? 'winner-p1' : 'winner-p2';

            // Supporto anche per i vecchi dati salvati prima di questa modifica
            const displayTitle = b.title || b.reason || "Discussione";
            const displaySub = b.subReason ? `<span class="history-subreason">${escapeHtml(b.subReason)}</span>` : "";

            const item = document.createElement("div");
            item.className = "history-item";
            item.innerHTML = `
                <div class="history-text">
                    <span class="history-reason">${escapeHtml(displayTitle)}</span>
                    ${displaySub}
                    <span class="history-time" style="margin-top: 4px;"><strong class="${winnerClass}" style="padding: 1px 4px; border-radius: 3px;">${winnerName} vince</strong></span>
                </div>
                <button class="delete-btn" onclick="deleteBattle(${b.originalIndex})" title="Elimina discussione">🗑️</button>
            `;
            dayGroup.appendChild(item);
        });

        historyList.appendChild(dayGroup);
    });
}

function registerWin(winner) {
    const userInput = reasonInput.value.trim();
    const selectedDate = battleDateInput.value;
    
    let dateOnly = "Oggi";
    if (selectedDate) {
        const parts = selectedDate.split('-');
        dateOnly = `${parts[2]}/${parts[1]}/${parts[0]}`;
    }

    // Conta quante discussioni ci sono già in quella stessa data
    const sameDayCount = appData.battles.filter(b => b.dateOnly === dateOnly).length + 1;
    
    // Il titolo è fisso con il progressivo
    const title = `Discussione del giorno #${sameDayCount}`;
    // Il motivo inserito diventa il sottotitolo (se lasciato vuoto, non mostra nulla sotto)
    const subReason = userInput ? `Motivo: ${userInput}` : "";

    appData.battles.push({
        winner: winner,
        title: title,
        subReason: subReason,
        dateOnly: dateOnly
    });

    reasonInput.value = "";
    battleDateInput.value = oggiString;
    saveData();
    updateUI();
}

// Funzione per eliminare una singola discussione
window.deleteBattle = function(index) {
    if (confirm("Vuoi davvero cancellare questa pietra miliare della vostra storia?")) {
        appData.battles.splice(index, 1);
        saveData();
        updateUI();
    }
}

btnP1.addEventListener("click", () => registerWin('p1'));
btnP2.addEventListener("click", () => registerWin('p2'));

function escapeHtml(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

if (BIN_ID && API_KEY) {
    loadData();
    setInterval(loadData, 10000);
}