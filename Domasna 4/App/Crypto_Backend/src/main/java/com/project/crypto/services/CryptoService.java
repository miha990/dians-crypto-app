package com.project.crypto.services;

import com.project.crypto.model.CoinData;
import com.project.crypto.repository.CsvIO;
import com.project.crypto.services.parsers.CoinDataCsvParser;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CryptoService {

    private final CsvIO repository;
    private final CoinDataCsvParser csvParser;

    private static final String FILE_PATH = "top_1000_crypto_data_final.csv";


    private static final String HEADER = "Coin_ID,Symbol,Date,Open,High,Low,Close,Volume,Price_24h,Change_24h,Volume_24h,High_24h,Low_24h";


    public List<CoinData> getAll() {
        System.out.println(">>> CryptoService.getAll() CALLED");

        List<String> lines = repository.readLines(FILE_PATH);
        System.out.println(">>> CSV LINES COUNT = " + lines.size());

        return lines.stream()
                .map(csvParser::parse)
                .filter(Objects::nonNull)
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

    public Optional<CoinData> getById(String id, String date) {
        return getAll().stream()
                .filter(c -> c.getCoinId().equals(id) && c.getDate().equals(date))
                .findFirst();
    }

}