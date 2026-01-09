package com.project.crypto.services.parsers;

import com.project.crypto.model.TechnicalAnalysis;
import org.springframework.stereotype.Component;
import java.time.LocalDate;

@Component
public class TechnicalAnalysisCsvParser implements CsvRowParser<TechnicalAnalysis> {

    @Override
    public TechnicalAnalysis parse(String line) {
        String[] tokens = line.split(",", -1);

        return TechnicalAnalysis.builder()
                .date(tokens[0].isEmpty() ? null : LocalDate.parse(tokens[0]))
                .coinId(tokens[1])
                .symbol(tokens[2])
                .open(pd(tokens[3]))
                .high(pd(tokens[4]))
                .low(pd(tokens[5]))
                .close(pd(tokens[6]))
                .volume(pd(tokens[7]))
                .rsi14(pd(tokens[8]))
                .macd(pd(tokens[9]))
                .macdSignal(pd(tokens[10]))
                .macdHist(pd(tokens[11]))
                .stochK(pd(tokens[12]))
                .stochD(pd(tokens[13]))
                .adx14(pd(tokens[14]))
                .plusDI14(pd(tokens[15]))
                .minusDI14(pd(tokens[16]))
                .cci20(pd(tokens[17]))
                .sma20(pd(tokens[18]))
                .sma50(pd(tokens[19]))
                .ema20(pd(tokens[20]))
                .ema50(pd(tokens[21]))
                .wma20(pd(tokens[22]))
                .wma50(pd(tokens[23]))
                .bbMiddle(pd(tokens[24]))
                .bbUpper(pd(tokens[25]))
                .bbLower(pd(tokens[26]))
                .vma20(pd(tokens[27]))
                .vma50(pd(tokens[28]))
                .rsiSignal(tokens[29])
                .macdSignalStr(tokens[30])
                .stochSignal(tokens[31])
                .adxSignal(tokens[32])
                .cciSignal(tokens[33])
                .smaCrossoverSignal(tokens[34])
                .emaCrossoverSignal(tokens[35])
                .bbSignal(tokens[36])
                .build();
    }

    private Double pd(String value) {
        try {
            return (value == null || value.isEmpty()) ? null : Double.parseDouble(value);
        } catch (NumberFormatException e) {
            return null;
        }
    }
}