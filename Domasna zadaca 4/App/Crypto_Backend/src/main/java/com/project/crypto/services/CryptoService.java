package com.project.crypto.services;

import com.project.crypto.model.CoinData;
import com.project.crypto.repository.CsvIO;
import com.project.crypto.services.parsers.CoinDataCsvParser;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CryptoService {

    private final CsvIO repository;
    private final CoinDataCsvParser csvParser;

    @Value("${csv.file:coins.csv}")
    private String csvFile;

    private static final String HEADER = "Coin_ID,Symbol,Date,Open,High,Low,Close,Volume,Price_24h,Change_24h,Volume_24h,High_24h,Low_24h";

    @PostConstruct
    public void init() { repository.initFile(csvFile, HEADER); }

    public List<CoinData> getAll() {
        return repository
                .readLines(csvFile).stream()
                .map(csvParser::parse)
                .toList();
    }

    public List<CoinData> getAllPaginated(int page, int size) {
        List<CoinData> all = getAll();
        int start = page * size;
        if (start > all.size())
            return List.of();

        int end = Math.min(start + size, all.size());
        return all.subList(start, end);
    }

    public List<CoinData> getHistory(String symbol) {
        String baseSymbol = symbol
                .replace("USDT", "")
                .replace("BUSD", "")
                .replace("USDC", "");
        return getAll().stream()
                .filter(c -> c.getSymbol().equalsIgnoreCase(baseSymbol))
                .toList();
    }

    public CoinData create(CoinData coin) {
        repository.appendLine(csvFile, coin.toString());
        return coin;
    }

    public Optional<CoinData> getById(String id, String date) {
        return getAll().stream()
                .filter(c -> c.getCoinId().equals(id) && c.getDate().equals(date))
                .findFirst();
    }

    public CoinData update(String id, String date, CoinData updated) {
        List<CoinData> all = getAll();
        List<String> updatedLines = all.stream()
                .map(c -> (c.getCoinId().equals(id) && c.getDate().equals(date)) ? updated : c)
                .map(Object::toString)
                .toList();
        repository.writeLines(csvFile, HEADER, updatedLines);
        return updated;
    }

    public void delete(String id, String date) {
        List<String> remaining = getAll().stream()
                .filter(c -> !(c.getCoinId().equals(id) && c.getDate().equals(date)))
                .map(Object::toString)
                .toList();
        repository.writeLines(csvFile, HEADER, remaining);
    }
}