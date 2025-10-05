let date = new Date();
document.getElementById("dateLabel").innerText = date.toLocaleString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

// Display date & current time
function updateClock() {
    const now = new Date();
    document.getElementById("timeLabel").innerText = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    document.getElementById("secondsLabel").innerText = now.getSeconds().toString().padStart(2, '0');
    document.getElementById("ampmLabel").innerText = now.getHours() >= 12 ? "PM" : "AM";
    document.getElementById("dateLabel").innerText = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}
updateClock();
setInterval(updateClock, 1000);

// Load alarms from localStorage
let alarms = JSON.parse(localStorage.getItem("alarms") || "[]");
let activeAlarms = {}; // Tracks which alarms are playing

renderAlarms();

// Set alarm
document.getElementById("setBtn").addEventListener("click", () => {
    const alarmTime = document.getElementById("alarmTime").value;
    if (!alarmTime) return;
    alarms.push(alarmTime);
    localStorage.setItem("alarms", JSON.stringify(alarms));
    renderAlarms();
});

// Clear all alarms
document.getElementById("clearBtn").addEventListener("click", () => {
    alarms = [];
    localStorage.setItem("alarms", JSON.stringify(alarms));
    activeAlarms = {};
    renderAlarms();
});

// Render alarms in the list
function renderAlarms() {
    const alarmSection = document.getElementById("alarms");
    alarmSection.innerHTML = "";

    if (alarms.length === 0) {
        const div = document.createElement("div");
        div.className = "alarm-item";
        div.textContent = "No alarms set";
        alarmSection.appendChild(div);
        return;
    }

    alarms.forEach((time, i) => {
        const div = document.createElement("div");
        div.className = "alarm-item";
        div.innerHTML = `
            <span class="alarm-time">${time}</span>
            <div>
                <button class="btn2" onclick="stopAlarm(${i})">Stop</button>
                <button class="btn2" onclick="deleteAlarm(${i})">Delete</button>
            </div>
        `;
        alarmSection.appendChild(div);
    });
}

// Delete individual alarm
function deleteAlarm(index) {
    alarms.splice(index, 1);
    localStorage.setItem("alarms", JSON.stringify(alarms));
    delete activeAlarms[index];
    renderAlarms();
}


// Trigger alarms
setInterval(() => {
    const now = new Date();
    const currentTime = now.getHours().toString().padStart(2, '0') + ":" + now.getMinutes().toString().padStart(2, '0');

    alarms.forEach((alarm, i) => {
        // If alarm time matches and not stopped this minute, play
        if (alarm === currentTime && !activeAlarms[i]) {
            const sound = document.getElementById("alarmSound");
            sound.play();
            activeAlarms[i] = now.getMinutes(); // store minute when played
        }

        // Reset only when a new minute starts
        if (activeAlarms[i] && activeAlarms[i] !== now.getMinutes() && alarm === currentTime) {
            activeAlarms[i] = false;
        }
    });
}, 1000);

// Updated stopAlarm
function stopAlarm(index) {
    const sound = document.getElementById("alarmSound");
    sound.pause();
    sound.currentTime = 0;
    activeAlarms[index] = new Date().getMinutes(); // mark as stopped for current minute
}
