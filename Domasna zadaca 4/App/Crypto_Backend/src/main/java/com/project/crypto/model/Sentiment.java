package com.project.crypto.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Sentiment {

    private String title;
    private String sentence;
    private String link;
    private String finalSentiment;
    private Double confidence;
    private String finbertSentiment;
    private Double finbertConfidence;
    private String vaderSentiment;
    private Double vaderCompound;
    private Boolean agreement;
    private String timestamp;

    @Override
    public String toString() {
        return String.join(",",
                title, sentence, link, finalSentiment,
                val(confidence), finbertSentiment, val(finbertConfidence),
                vaderSentiment, val(vaderCompound), val(agreement), timestamp
        );
    }

    private String val(Object obj) {
        return obj == null ? "" : obj.toString();
    }
}