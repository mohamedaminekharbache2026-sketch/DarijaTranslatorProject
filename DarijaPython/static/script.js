
function copyText() {

    const element = document.getElementById("translation");

    if (!element) return;

    navigator.clipboard.writeText(element.innerText)
        .then(() => alert("Traduction copiée !"))
        .catch(() => alert("Impossible de copier le texte."));
}


// Attendre le chargement des voix
function getAvailableVoices() {

    return new Promise(resolve => {

        const voices = speechSynthesis.getVoices();

        if (voices.length > 0) {
            resolve(voices);
            return;
        }

        speechSynthesis.addEventListener(
            "voiceschanged",
            () => resolve(speechSynthesis.getVoices()),
            { once: true }
        );

        setTimeout(() => {
            resolve(speechSynthesis.getVoices());
        }, 3000);

    });
}


// Lecture vocale
async function speakText() {

    const element = document.getElementById("translation");

    if (!element) return;

    const text = element.innerText.trim();

    if (!text) return;

    speechSynthesis.cancel();

    const voices = await getAvailableVoices();

    // Détecter le texte arabe
    const isArabic = /[\u0600-\u06FF]/.test(text);

    const language = isArabic ? "ar" : "fr";

    // Chercher une voix correspondant à la langue
    const voice = voices.find(v =>
        v.lang.toLowerCase().startsWith(language)
    );

    const utterance = new SpeechSynthesisUtterance(text);

    utterance.lang = isArabic ? "ar-MA" : "fr-FR";

    utterance.rate = 0.85;
    utterance.pitch = 1;

    if (voice) {
        utterance.voice = voice;
    }

    utterance.onstart = () => {
        console.log("Lecture démarrée");
    };

    utterance.onend = () => {
        console.log("Lecture terminée");
    };

    utterance.onerror = (event) => {
        console.error("Erreur vocale :", event.error);
    };

    speechSynthesis.speak(utterance);
}


// Arrêter la lecture
function stopSpeech() {

    speechSynthesis.cancel();

}


// Désactiver temporairement le bouton pendant l'envoi
const form = document.getElementById("translateForm");

if (form) {

    form.addEventListener("submit", () => {

        const button = document.getElementById("translateBtn");

        button.disabled = true;

        button.textContent = "⏳ Translation in progress...";

        speechSynthesis.cancel();

    });

}
