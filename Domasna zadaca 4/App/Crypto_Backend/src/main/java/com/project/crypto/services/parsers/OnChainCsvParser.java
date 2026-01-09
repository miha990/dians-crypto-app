package com.project.crypto.services.parsers;

import com.project.crypto.model.OnChain;
import org.springframework.stereotype.Component;

@Component
public class OnChainCsvParser implements CsvRowParser<OnChain> {
    @Override
    public OnChain parse(String line) {
        String[] tokens = line.split(",", -1);
        return OnChain.builder()
                .symbol(tokens[0])
                .activeAddresses(pl(tokens[1]))
                .transactionsCount(pl(tokens[2]))
                .exchangeFlow(pd(tokens[3]))
                .hashRate(pd(tokens[4]))
                .tvl(pd(tokens[5]))
                .marketCap(pd(tokens[6]))
                .volume24h(pd(tokens[7]))
                .nvt(pd(tokens[8]))
                .mvrv(pd(tokens[9]))
                .build();
    }

    private Long pl(String s) {
        return s.isEmpty() ? null : Long.parseLong(s);
    }

    private Double pd(String s) {
        return s.isEmpty() ? null : Double.parseDouble(s);
    }
}
