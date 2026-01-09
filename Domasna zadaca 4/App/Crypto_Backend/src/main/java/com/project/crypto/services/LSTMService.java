//package com.project.crypto.services;
//
//import com.project.crypto.model.LSTM;
//import com.project.crypto.repository.CsvIO;
//import com.project.crypto.services.parsers.LSTMCsvParser;
//import lombok.RequiredArgsConstructor;
//import org.springframework.stereotype.Service;
//import java.util.List;
//
//@Service
//@RequiredArgsConstructor
//public class LSTMService {
//    private final CsvIO repository;
//    private final LSTMCsvParser csvParser;
//
//    public List<LSTM> getAllCoins() {
//        return repository.readLines("LSTM_output.csv").stream()
//                .filter(line -> line.split("\\s+").length == 5)
//                .map(csvParser::parse).toList();
//    }
//
//    public LSTM getCoinBySymbol(String symbol) {
//        return getAllCoins().stream()
//                .filter(c -> c.getSymbol().equalsIgnoreCase(symbol))
//                .findFirst().orElse(null);
//    }
//}

package com.project.crypto.services;

import com.project.crypto.model.LSTM;
import com.project.crypto.repository.CsvIO;
import com.project.crypto.services.parsers.LSTMCsvParser;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class LSTMService {
    private final CsvIO repository;
    private final LSTMCsvParser csvParser;
    private static final String FILE_PATH = "LSTM_output.csv";

    public List<LSTM> getAllCoins() {
        return repository.readLines(FILE_PATH).stream()
                .filter(line -> line.split(",").length >= 5)
                .map(csvParser::parse)
                .filter(java.util.Objects::nonNull)
                .toList();
    }

    public LSTM getCoinBySymbol(String symbol) {
        return getAllCoins().stream()
                .filter(c -> c.getSymbol().equalsIgnoreCase(symbol))
                .findFirst()
                .orElse(null);
    }
}