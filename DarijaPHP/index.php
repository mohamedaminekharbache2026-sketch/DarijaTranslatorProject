
<?php
$translation = "";
$error = "";
$sourceText = "";

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    $sourceText = trim($_POST["text"] ?? "");

    if ($sourceText === "") {
        $error = "Veuillez saisir un texte.";
    } else {

        $apiUrl = "http://localhost:8080/DarijaTranslatorf/api/translator/translate";

        $ch = curl_init($apiUrl);

        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => json_encode([
                "text" => $sourceText
            ]),
            CURLOPT_HTTPHEADER => [
                "Content-Type: application/json",
                "Authorization: Basic " . base64_encode("user:user123")
            ],
            CURLOPT_TIMEOUT => 60
        ]);

        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);

        if ($response === false) {
            $error = "Erreur de connexion au serveur.";
        } else {
            $data = json_decode($response, true);

            if ($httpCode >= 200 && $httpCode < 300) {
                $translation =
                    $data["translation"] ??
                    $data["translatedText"] ??
                    $data["result"] ??
                    "";

                if (!$translation) {
                    $error = "Traduction introuvable.";
                }
            } else {
                $error = "Erreur HTTP : " . $httpCode;
            }
        }

        curl_close($ch);
    }
}
?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Darija Translator</title>

    <link rel="stylesheet" href="style.css">
</head>

<body>

<div class="app">

    <header class="navbar">
        <div class="logo">
            <div class="logo-icon">د</div>
            <div>
                <h2>Darija Translator</h2>
                <span>Moroccan Arabic AI Translator</span>
            </div>
        </div>

        <div class="ai-badge">✦ AI Powered</div>
    </header>

    <main class="main-content">

        <section class="hero">
            <span class="flag">🇲🇦</span>
            <h1>Break language barriers</h1>
            <p>Translate your text into natural Moroccan Darija.</p>
        </section>

        <section class="translator-card">

            <form method="POST">

                <div class="section-title">
                    <label for="text">Source text</label>
                    <span>English / French / Other</span>
                </div>

                <textarea
                    id="text"
                    name="text"
                    placeholder="Write or paste your text here..."
                    required
                ><?= htmlspecialchars($sourceText, ENT_QUOTES, 'UTF-8') ?></textarea>

                <div class="actions">
                    <span class="hint">Enter your text to translate</span>

                    <button type="submit" class="translate-btn">
                        ✦ Translate to Darija
                    </button>
                </div>

            </form>

            <?php if ($error): ?>
                <div class="error">
                    ⚠ <?= htmlspecialchars($error) ?>
                </div>
            <?php endif; ?>

            <?php if ($translation): ?>

                <div class="translation-section">

                    <div class="section-title">
                        <label>Darija translation</label>
                        <span class="completed">● Completed</span>
                    </div>

                    <div
                        class="translation-result"
                        id="translation"
                        dir="auto"
                    ><?= htmlspecialchars($translation, ENT_QUOTES, 'UTF-8') ?></div>

                    <div class="result-actions">

                        <button type="button" onclick="copyText()">
                            📋 Copy
                        </button>

                        <button type="button" onclick="speakText()">
                            🔊 Listen
                        </button>

                        <button type="button" onclick="stopSpeech()">
                            ⏹ Stop
                        </button>

                    </div>

                </div>

            <?php endif; ?>

        </section>

        <footer>
            <p>Darija Translator © 2026</p>
            <span>Powered by Java REST API · Gemini</span>
        </footer>

    </main>

</div>

<script src="script.js"></script>

</body>
</html>
