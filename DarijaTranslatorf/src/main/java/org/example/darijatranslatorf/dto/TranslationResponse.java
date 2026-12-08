package org.example.darijatranslatorf.dto;

public class TranslationResponse {

    private String sourceText;
    private String translatedText;

    public TranslationResponse() {
    }

    public TranslationResponse(String sourceText, String translatedText) {
        this.sourceText = sourceText;
        this.translatedText = translatedText;
    }

    public String getSourceText() {
        return sourceText;
    }

    public void setSourceText(String sourceText) {
        this.sourceText = sourceText;
    }

    public String getTranslatedText() {
        return translatedText;
    }

    public void setTranslatedText(String translatedText) {
        this.translatedText = translatedText;
    }
}