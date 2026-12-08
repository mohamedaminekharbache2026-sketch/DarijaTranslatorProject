package org.example.darijatranslatorf.service;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;

import org.example.darijatranslatorf.client.GeminiClient;

import java.io.IOException;

@ApplicationScoped
public class TranslatorService {

    @Inject
    private GeminiClient geminiClient;

    public String translate(String text)
            throws IOException, InterruptedException {

        if (text == null || text.isBlank()) {
            throw new IllegalArgumentException(
                    "Le texte ne peut pas être vide."
            );
        }

        return geminiClient.generateTranslation(text);
    }
}