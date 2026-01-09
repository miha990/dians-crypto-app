package com.project.crypto.services.parsers;

import com.project.crypto.model.CoinData;
import org.springframework.stereotype.Component;

@Component
public class CoinDataCsvParser implements CsvRowParser<CoinData> {

    @Override
    public CoinData parse(String line) {
        String[] tokens = line.split(",", -1);

        return CoinData.builder()
                .coinId(tokens[0])
                .symbol(tokens[1])
                .date(tokens[2])
                .open(pd(tokens[3]))
                .high(pd(tokens[4]))
                .low(pd(tokens[5]))
                .close(pd(tokens[6]))
                .volume(pd(tokens[7]))
                .price24h(pd(tokens[8]))
                .change24h(pd(tokens[9]))
                .volume24h(pd(tokens[10]))
                .high24h(pd(tokens[11]))
                .low24h(pd(tokens[12]))
                .build();
    }

    private Double pd(String s) {
        return (s == null || s.isEmpty()) ? null : Double.parseDouble(s);
    }
}