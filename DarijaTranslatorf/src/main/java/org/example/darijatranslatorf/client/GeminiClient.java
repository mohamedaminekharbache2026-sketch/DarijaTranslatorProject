
package org.example.darijatranslatorf.client;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;

import jakarta.enterprise.context.ApplicationScoped;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.logging.Logger;

@ApplicationScoped
public class GeminiClient {

    private static final Logger LOGGER =
            Logger.getLogger(GeminiClient.class.getName());

    private static final String MODEL =
            System.getenv().getOrDefault(
                    "GEMINI_MODEL",
                    "gemini-2.5-flash"
            );

    private static final String PROMPT = """
        You are a professional Moroccan Darija translator.

        Your ONLY task is to translate the user's text
        into authentic, natural Moroccan Darija.

        STRICT TRANSLATION RULES:

        - Detect automatically whether the input is French or English.
        - Always translate into Moroccan Darija.
        - NEVER return the original text unchanged.
        - NEVER translate into French or English.
        - Use authentic Moroccan everyday expressions.
        - Use Arabic script exclusively.
        - Avoid Modern Standard Arabic (Fusha).
        - Preserve the original meaning and context.
        - Use simple and natural Moroccan vocabulary.
        - Adapt expressions to Moroccan culture.
        - Use masculine or feminine forms according to context.
        - Do not translate word by word.
        - Do not add explanations or comments.
        - Do not repeat the original text.
        - Return ONLY the translation.

        EXAMPLES:

        French: Bonjour, comment allez-vous ?
        Darija: سلام، كيداير؟

        French: Je vais au travail.
        Darija: أنا غادي للخدمة.

        French: Je m'appelle Ahmed et je suis étudiant.
        Darija: سميتي أحمد وأنا طالب.

        French: Mon ami vient demain.
        Darija: صاحبي غادي يجي غدا.

        French: Merci beaucoup.
        Darija: شكراً بزاف.

        English: How are you?
        Darija: كيداير؟

        English: I love my family.
        Darija: كنبغي عائلتي.

        English: Where are you going?
        Darija: فين غادي؟

        IMPORTANT:
        Translate every new input.
        Never copy the input as the output.
        Return only Moroccan Darija in Arabic script.
        """;

    private final HttpClient httpClient =
            HttpClient.newBuilder()
                    .connectTimeout(Duration.ofSeconds(20))
                    .build();

    private final ObjectMapper mapper =
            new ObjectMapper();

    public String generateTranslation(String text)
            throws IOException, InterruptedException {

        if (text == null || text.isBlank()) {
            throw new IllegalArgumentException(
                    "Le texte ne peut pas être vide."
            );
        }

        String apiKey = System.getenv("GEMINI_API_KEY");

        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException(
                    "GEMINI_API_KEY absente."
            );
        }

        LOGGER.info("Gemini model: " + MODEL);

        String translation =
                callGemini(apiKey, text, false);

        if (isInvalidTranslation(translation)) {

            LOGGER.warning(
                    "Réponse non conforme. Nouvelle tentative."
            );

            translation =
                    callGemini(apiKey, text, true);
        }

        if (isInvalidTranslation(translation)) {
            throw new IOException(
                    "Gemini n'a pas retourné une traduction "
                            + "valide en darija."
            );
        }

        LOGGER.info("Translation completed successfully.");

        return translation;
    }

    private String callGemini(
            String apiKey,
            String text,
            boolean retry
    ) throws IOException, InterruptedException {

        ObjectNode body = mapper.createObjectNode();

        // System instruction
        body.putObject("systemInstruction")
                .putArray("parts")
                .addObject()
                .put("text", PROMPT);

        // User input
        String userPrompt;

        if (retry) {
            userPrompt = """
                Translate this text again into authentic
                Moroccan Darija.

                Do not repeat the original text.
                Use Arabic script exclusively.
                Return only the translation.

                TEXT:
                """ + text;
        } else {
            userPrompt = """
                Translate the following text into Moroccan Darija.
                Return only the translation in Arabic script.

                TEXT:
                """ + text;
        }

        body.putArray("contents")
                .addObject()
                .put("role", "user")
                .putArray("parts")
                .addObject()
                .put("text", userPrompt);

        // Generation configuration
        ObjectNode config =
                body.putObject("generationConfig");

        config.put("temperature", 0.0);
        config.put("maxOutputTokens", 512);

        String url =
                "https://generativelanguage.googleapis.com/v1beta/models/"
                        + MODEL
                        + ":generateContent";

        HttpRequest request =
                HttpRequest.newBuilder()
                        .uri(URI.create(url))
                        .timeout(Duration.ofSeconds(60))
                        .header("Content-Type", "application/json")
                        .setHeader("x-goog-api-key", apiKey)
                        .POST(
                                HttpRequest.BodyPublishers.ofString(
                                        mapper.writeValueAsString(body)
                                )
                        )
                        .build();

        HttpResponse<String> response =
                httpClient.send(
                        request,
                        HttpResponse.BodyHandlers.ofString()
                );

        if (response.statusCode() != 200) {
            throw new IOException(
                    "Gemini HTTP "
                            + response.statusCode()
                            + " : " + response.body()
            );
        }

        JsonNode root =
                mapper.readTree(response.body());

        JsonNode candidates =
                root.path("candidates");

        if (!candidates.isArray()
                || candidates.isEmpty()) {
            throw new IOException(
                    "Aucune réponse Gemini."
            );
        }

        JsonNode candidate = candidates.get(0);

        String finishReason =
                candidate.path("finishReason").asText("");

        if ("SAFETY".equals(finishReason)
                || "RECITATION".equals(finishReason)) {
            throw new IOException(
                    "Réponse Gemini bloquée : " + finishReason
            );
        }

        JsonNode parts =
                candidate.path("content").path("parts");

        StringBuilder result =
                new StringBuilder();

        if (parts.isArray()) {
            for (JsonNode part : parts) {
                if (part.has("text")) {
                    result.append(
                            part.get("text").asText()
                    );
                }
            }
        }

        String output = result.toString().trim();

        if (output.isEmpty()) {
            throw new IOException(
                    "Réponse Gemini vide."
            );
        }

        LOGGER.info("Gemini response received.");

        return output;
    }

    private boolean isInvalidTranslation(String text) {

        if (text == null || text.isBlank()) {
            return true;
        }

        // Must contain Arabic characters
        if (!text.matches("(?s).*\\p{InArabic}.*")) {
            return true;
        }

        // Reject Latin characters
        if (text.matches("(?s).*\\p{IsLatin}.*")) {
            return true;
        }

        return false;
    }
}
