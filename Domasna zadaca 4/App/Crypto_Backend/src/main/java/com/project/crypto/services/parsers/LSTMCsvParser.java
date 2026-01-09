package com.project.crypto.services.parsers;

import com.project.crypto.model.LSTM;
import org.springframework.stereotype.Component;

@Component
public class LSTMCsvParser implements CsvRowParser<LSTM> {

    @Override
    public LSTM parse(String line) {
        if (line == null || line.isBlank() || line.startsWith("Symbol")) {
            return null;
        }
        String[] tokens = line.split(",");
        if (tokens.length < 5)
            return null;
        try {
            return LSTM.builder()
                    .symbol(tokens[0].trim())
                    .rmse(Double.parseDouble(tokens[1].trim()))
                    .mape(Double.parseDouble(tokens[2].trim()))
                    .r2(Double.parseDouble(tokens[3].trim()))
                    .validationSamples(Double.parseDouble(tokens[4].trim()))
                    .build();
        } catch (NumberFormatException e) {
            System.err.println("Skipping malformed row: " + line);
            return null;
        }
    }
}