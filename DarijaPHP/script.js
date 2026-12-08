
function copyText() {
    const element = document.getElementById("translation");

    if (!element) return;

    navigator.clipboard.writeText(element.innerText)
        .then(() => alert("Translation copied!"))
        .catch(() => alert("Copy failed."));
}

function speakText() {
    const element = document.getElementById("translation");

    if (!element) return;

    const text = element.innerText.trim();

    if (!text) return;

    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);

    const isArabic = /[\u0600-\u06FF]/.test(text);

    utterance.lang = isArabic ? "ar-MA" : "fr-FR";
    utterance.rate = 0.85;

    speechSynthesis.speak(utterance);
}

function stopSpeech() {
    speechSynthesis.cancel();
}
