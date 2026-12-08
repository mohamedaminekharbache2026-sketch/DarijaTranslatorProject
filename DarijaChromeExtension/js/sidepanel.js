
const API_URL =
    "http://localhost:8080/DarijaTranslatorf/api/translator/translate";

const USERNAME = "user";
const PASSWORD = "user123";

// ========================================
// ELEMENTS HTML
// ========================================

const sourceText = document.getElementById("sourceText");
const translateBtn = document.getElementById("translateBtn");
const result = document.getElementById("result");
const status = document.getElementById("status");
const copyBtn = document.getElementById("copyBtn");
const speakBtn = document.getElementById("speakBtn");
const stopBtn = document.getElementById("stopBtn");

let translationInProgress = false;
let currentUtterance = null;
let speechRequestId = 0;

// ========================================
// ATTENDRE LES VOIX DISPONIBLES
// ========================================

function waitForVoices() {

    return new Promise((resolve) => {

        let voices = speechSynthesis.getVoices();

        if (voices.length > 0) {
            resolve(voices);
            return;
        }

        let completed = false;

        function finish() {
            if (completed) return;

            completed = true;
            clearTimeout(timeout);

            resolve(speechSynthesis.getVoices());
        }

        speechSynthesis.addEventListener(
            "voiceschanged",
            finish,
            { once: true }
        );

        const timeout = setTimeout(finish, 3000);

    });
}

// ========================================
// DETECTER LA LANGUE DU TEXTE TRADUIT
// ========================================

function detectLanguage(text) {

    const arabicCount =
        (text.match(/[\u0600-\u06FF]/g) || []).length;

    const latinCount =
        (text.match(/[a-zA-Z]/g) || []).length;

    if (arabicCount > 0 && arabicCount >= latinCount) {
        return "ar";
    }

    return "latin";
}

// ========================================
// CHOISIR LA VOIX
// ========================================

function selectVoice(voices, language) {

    if (language === "ar") {

        // Priorité à une voix marocaine si disponible
        let voice = voices.find(v =>
            v.lang.toLowerCase() === "ary-ma"
        );

        // Sinon, chercher une voix arabe
        if (!voice) {
            voice = voices.find(v =>
                v.lang.toLowerCase().startsWith("ar")
            );
        }

        return voice || null;
    }

    // Pour la darija écrite en alphabet latin
    return voices.find(v =>
        v.lang.toLowerCase().startsWith("fr")
    ) || null;
}

// ========================================
// LIRE UNIQUEMENT LA TRADUCTION
// ========================================

async function speakTranslation() {

    const translatedText = result.textContent.trim();

    if (!translatedText ||
        translatedText === "Votre traduction apparaîtra ici...") {

        status.textContent = "Aucune traduction à lire.";
        return;
    }

    const requestId = ++speechRequestId;

    speechSynthesis.cancel();

    currentUtterance = null;

    status.textContent = "Préparation de la voix...";

    const voices = await waitForVoices();

    // Éviter une ancienne lecture si une nouvelle demande arrive
    if (requestId !== speechRequestId) return;

    const language = detectLanguage(translatedText);

    const selectedVoice = selectVoice(voices, language);

    const utterance =
        new SpeechSynthesisUtterance(translatedText);

    // Langue de la traduction
    utterance.lang = language === "ar"
        ? "ar-MA"
        : "fr-FR";

    utterance.rate = 0.85;
    utterance.pitch = 1;
    utterance.volume = 1;

    if (selectedVoice) {
        utterance.voice = selectedVoice;
    }

    currentUtterance = utterance;

    utterance.onstart = () => {
        if (requestId === speechRequestId) {
            status.textContent = "Lecture de la traduction...";
        }
    };

    utterance.onend = () => {

        if (requestId === speechRequestId) {
            status.textContent = "Lecture terminée !";
            currentUtterance = null;
        }

    };

    utterance.onerror = (event) => {

        if (requestId === speechRequestId) {
            status.textContent =
                "Erreur de lecture : " + event.error;

            currentUtterance = null;
        }

    };

    speechSynthesis.speak(utterance);
}

// ========================================
// CHARGER LE TEXTE SELECTIONNE
// ========================================

async function loadSelectedText() {

    try {

        const data = await chrome.storage.local.get(
            "selectedText"
        );

        if (data.selectedText) {
            sourceText.value = data.selectedText;
        }

    } catch (error) {

        console.error("Erreur stockage :", error);

    }

}

// ========================================
// TRADUCTION AVEC API WILDFLY
// ========================================

async function translateText() {

    const text = sourceText.value.trim();

    if (!text) {

        status.textContent = "Veuillez saisir un texte.";
        return;
    }

    if (translationInProgress) return;

    translationInProgress = true;

    translateBtn.disabled = true;
    speakBtn.disabled = true;

    speechRequestId++;
    speechSynthesis.cancel();

    result.textContent = "";

    status.textContent = "Traduction en cours...";

    try {

        const credentials =
            btoa(USERNAME + ":" + PASSWORD);

        const response = await fetch(API_URL, {

            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": "Basic " + credentials
            },

            body: JSON.stringify({
                text: text
            })

        });

        const data = await response.json();

        if (!response.ok) {

            throw new Error(
                data.error ||
                "Erreur HTTP " + response.status
            );

        }

        // Récupérer uniquement le texte traduit
        const translatedText =
            data.translation ||
            data.translatedText ||
            data.result;

        if (
            typeof translatedText !== "string" ||
            !translatedText.trim()
        ) {

            throw new Error("Traduction introuvable.");

        }

        // Afficher uniquement la traduction
        result.textContent = translatedText.trim();

        status.textContent = "Traduction terminée !";

        speakBtn.disabled = false;

        // Lire automatiquement après la traduction
        await speakTranslation();

    } catch (error) {

        console.error("Erreur API :", error);

        status.textContent =
            "Échec : " + error.message;

    } finally {

        translateBtn.disabled = false;
        translationInProgress = false;

    }

}

// ========================================
// COPIER LA TRADUCTION
// ========================================

copyBtn.addEventListener("click", async () => {

    const translatedText = result.textContent.trim();

    if (!translatedText) {

        status.textContent = "Aucune traduction à copier.";
        return;
    }

    try {

        await navigator.clipboard.writeText(
            translatedText
        );

        status.textContent = "Traduction copiée !";

    } catch (error) {

        status.textContent = "Impossible de copier le texte.";

        console.error(error);

    }

});

// ========================================
// BOUTON ECOUTER
// ========================================

speakBtn.addEventListener("click", () => {

    speakTranslation();

});

// ========================================
// BOUTON ARRETER
// ========================================

if (stopBtn) {

    stopBtn.addEventListener("click", () => {

        speechRequestId++;

        speechSynthesis.cancel();

        currentUtterance = null;

        status.textContent = "Lecture arrêtée.";

    });

}

// ========================================
// BOUTON TRADUIRE
// ========================================

translateBtn.addEventListener(
    "click",
    translateText
);

// ========================================
// INITIALISATION
// ========================================

async function initialize() {

    // Précharger les voix
    speechSynthesis.getVoices();

    // Charger le texte sélectionné
    await loadSelectedText();

}

initialize();
