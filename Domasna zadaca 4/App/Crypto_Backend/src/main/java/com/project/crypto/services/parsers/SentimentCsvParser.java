package com.project.crypto.services.parsers;

import com.project.crypto.model.Sentiment;
import org.springframework.stereotype.Component;
import java.util.ArrayList;
import java.util.List;

@Component
public class SentimentCsvParser implements CsvRowParser<Sentiment> {

    @Override
    public Sentiment parse(String line) {
        List<String> lines = customSplit(line);

        return Sentiment.builder()
                .title(get(lines, 0))
                .sentence(get(lines, 1))
                .link(get(lines, 2))
                .finalSentiment(get(lines, 3))
                .confidence(pd(get(lines, 4)))
                .finbertSentiment(get(lines, 5))
                .finbertConfidence(pd(get(lines, 6)))
                .vaderSentiment(get(lines, 7))
                .vaderCompound(pd(get(lines, 8)))
                .agreement(pb(get(lines, 9)))
                .timestamp(get(lines, 10))
                .build();
    }

    private List<String> customSplit(String line) {
        List<String> fields = new ArrayList<>();
        StringBuilder sb = new StringBuilder();
        boolean inQuotes = false;

        for (char c : line.toCharArray()) {
            if (c == '\"') {
                inQuotes = !inQuotes;
            } else if (c == ',' && !inQuotes) {
                fields.add(sb.toString().trim());
                sb.setLength(0);
            } else {
                sb.append(c);
            }
        }
        fields.add(sb.toString().trim());
        return fields;
    }

    private String get(List<String> list, int index) {
        return (index < list.size()) ? list.get(index) : "";
    }

    private Double pd(String s) {
        return (s == null || s.isEmpty()) ? null : Double.parseDouble(s);
    }

    private Boolean pb(String s) {
        return (s == null || s.isEmpty()) ? null : Boolean.parseBoolean(s);
    }
}