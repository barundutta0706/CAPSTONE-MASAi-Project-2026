const screens = Array.from(document.querySelectorAll(".screen"));
const navButtons = Array.from(document.querySelectorAll("[data-target]"));
const title = document.querySelector("#screen-title");

function showScreen(targetId) {
  const target = document.getElementById(targetId);
  if (!target) return;

  screens.forEach((screen) => {
    screen.classList.toggle("is-active", screen.id === targetId);
  });

  document.querySelectorAll(".nav-item").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.target === targetId);
  });

  title.textContent = target.dataset.title || "Wireframe";
}

navButtons.forEach((button) => {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    showScreen(button.dataset.target);
  });
});

// ── 1. Visual Body Map Logic ──────────────────────────────────────
const bodyMapBtn = document.getElementById("body-map-btn");
const bodyMapModal = document.getElementById("body-map-modal");
const modalCloseBtn = document.getElementById("modal-close-btn");
const modalAddBtn = document.getElementById("modal-add-btn");
const selectedPartLabel = document.getElementById("selected-part-label");
const symptomButtonsContainer = document.getElementById("symptom-buttons");
const chatQuestionInput = document.getElementById("chat-question");

const symptomsByPart = {
  head: ["Headache (सिरदर्द)", "Dizziness (चक्कर)", "Blurred Vision (धुंधली दृष्टि)"],
  chest: ["Chest Pain (सीने में दर्द)", "Breathing Difficulty (सांस की तकलीफ)", "Heart Palpitations (धड़कन तेज होना)"],
  abdomen: ["Stomach Ache (पेट दर्द)", "Nausea (उल्टी महसूस होना)", "Acid Reflux (एसिडिटी)"],
  pelvis: ["Cramps (ऐंठन)", "Menstrual Pain (मासिक धर्म का दर्द)", "Pelvic Pressure (पेल्विक दबाव)"],
};

let activePart = null;
let selectedSymptoms = [];

bodyMapBtn.addEventListener("click", () => {
  bodyMapModal.style.display = "grid";
  resetBodyMap();
});

modalCloseBtn.addEventListener("click", () => {
  bodyMapModal.style.display = "none";
});

document.querySelectorAll(".body-part").forEach((part) => {
  part.addEventListener("click", () => {
    document.querySelectorAll(".body-part").forEach((p) => p.classList.remove("selected"));
    part.classList.add("selected");

    activePart = part.dataset.part;
    selectedPartLabel.textContent = `Selected: ${activePart.toUpperCase()}`;
    selectedSymptoms = [];
    renderSymptomButtons(activePart);
  });
});

function renderSymptomButtons(part) {
  symptomButtonsContainer.innerHTML = "";
  const symptoms = symptomsByPart[part] || [];
  symptoms.forEach((symptom) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "secondary-action";
    btn.style.minHeight = "32px";
    btn.style.padding = "4px 10px";
    btn.style.fontSize = "12px";
    btn.textContent = symptom;

    btn.addEventListener("click", () => {
      if (selectedSymptoms.includes(symptom)) {
        selectedSymptoms = selectedSymptoms.filter((s) => s !== symptom);
        btn.style.background = "#edf3f7";
        btn.style.color = "var(--ink)";
      } else {
        selectedSymptoms.push(symptom);
        btn.style.background = "var(--primary)";
        btn.style.color = "#fff";
      }
    });

    symptomButtonsContainer.appendChild(btn);
  });
}

function resetBodyMap() {
  document.querySelectorAll(".body-part").forEach((p) => p.classList.remove("selected"));
  selectedPartLabel.textContent = "Selected: None";
  symptomButtonsContainer.innerHTML = "";
  selectedSymptoms = [];
  activePart = null;
}

modalAddBtn.addEventListener("click", () => {
  if (selectedSymptoms.length > 0 && activePart) {
    const symptomQuery = `Region: ${activePart.toUpperCase()} | Symptoms: ${selectedSymptoms.join(", ")}`;
    const currentVal = chatQuestionInput.value.trim();
    if (!currentVal || currentVal === "Type your question...") {
      chatQuestionInput.value = symptomQuery;
    } else {
      chatQuestionInput.value = `${currentVal} | ${symptomQuery}`;
    }
  }
  bodyMapModal.style.display = "none";
});

// ── 2. Prescription OCR Scanner Logic ───────────────────────────────
const ocrBtn = document.getElementById("ocr-btn");
const ocrFileInput = document.getElementById("ocr-file-input");

ocrBtn.addEventListener("click", () => {
  ocrFileInput.click();
});

ocrFileInput.addEventListener("change", () => {
  if (ocrFileInput.files && ocrFileInput.files[0]) {
    const fileName = ocrFileInput.files[0].name;

    // Simulate uploading prescription to chat window
    const chatWindow = document.querySelector(".chat-window");

    // User upload message bubble
    const userMsg = document.createElement("article");
    userMsg.className = "message user-message";
    userMsg.innerHTML = `<p>📄 Uploaded Prescription: <strong>${fileName}</strong></p>`;

    // Insert before suggestions / inputs
    chatWindow.insertBefore(userMsg, document.querySelector(".suggestions"));

    // Bot scanning response message bubble
    setTimeout(() => {
      const botMsg = document.createElement("article");
      botMsg.className = "message assistant-message";
      botMsg.innerHTML = `
        <div class="message-title">📄 Prescription Scanned (पर्चा स्कैन किया गया)</div>
        <p><strong>Detected Medication / दवा सूची:</strong></p>
        <ul>
          <li><strong>Paracetamol 500mg</strong>: 1 tablet, 3 times a day (after meals) / १ गोली, दिन में ३ बार (भोजन के बाद)</li>
          <li><strong>Amoxicillin 250mg</strong>: 1 capsule, 2 times a day (antibiotic course) / १ कैप्सूल, दिन में २ बार (एंटीबायोटिक कोर्स)</li>
        </ul>
        <div class="guidance-grid" style="margin-top: 10px;">
          <div class="warning-box">
            <strong>Precautions / सावधानियां:</strong>
            <p style="font-size:12px; margin:0;">Finish full course. Avoid alcohol / कोर्स पूरा करें। शराब से बचें।</p>
          </div>
        </div>
      `;
      chatWindow.insertBefore(botMsg, document.querySelector(".suggestions"));
      chatWindow.scrollTop = chatWindow.scrollHeight;
    }, 1200);
  }
});

// ── 3. Queue Booking & Audio Rights Broadcast ───────────────────────
const bookQueueBtn = document.getElementById("wireframe-book-queue-btn");
const queuePassCard = document.getElementById("wireframe-queue-pass");
const broadcastBtn = document.getElementById("wireframe-broadcast-btn");

bookQueueBtn.addEventListener("click", () => {
  queuePassCard.style.display = "block";
  bookQueueBtn.style.display = "none";
});

broadcastBtn.addEventListener("click", () => {
  const text = "टोकन नंबर 892। जिला अस्पताल में आपका इलाज आपका अधिकार है। अपनी बारी की प्रतीक्षा करें।";

  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "hi-IN";
    utter.rate = 0.9;
    window.speechSynthesis.speak(utter);
  } else {
    alert("Audio TTS not supported on this browser. Ticket Details: Token #SM-892");
  }
});
