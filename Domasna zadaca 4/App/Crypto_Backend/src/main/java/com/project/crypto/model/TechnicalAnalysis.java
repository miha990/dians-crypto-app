package com.project.crypto.model;

import java.time.LocalDate;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class TechnicalAnalysis {

    private LocalDate date;
    private String coinId;
    private String symbol;

    private Double open;
    private Double high;
    private Double low;
    private Double close;
    private Double volume;

    private Double rsi14;
    private Double macd;
    private Double macdSignal;
    private Double macdHist;
    private Double stochK;
    private Double stochD;
    private Double adx14;
    private Double plusDI14;
    private Double minusDI14;
    private Double cci20;

    private Double sma20;
    private Double sma50;
    private Double ema20;
    private Double ema50;
    private Double wma20;
    private Double wma50;
    private Double bbMiddle;
    private Double bbUpper;
    private Double bbLower;
    private Double vma20;
    private Double vma50;

    private String rsiSignal;
    private String macdSignalStr;
    private String stochSignal;
    private String adxSignal;
    private String cciSignal;
    private String smaCrossoverSignal;
    private String emaCrossoverSignal;
    private String bbSignal;
}