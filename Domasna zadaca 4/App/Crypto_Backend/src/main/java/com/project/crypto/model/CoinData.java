package com.project.crypto.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class CoinData {

    private String coinId;
    private String symbol;
    private String date;
    private Double open;
    private Double high;
    private Double low;
    private Double close;
    private Double volume;
    private Double price24h;
    private Double change24h;
    private Double volume24h;
    private Double high24h;
    private Double low24h;

    @Override
    public String toString() {
        return String.join(",",
                coinId,
                symbol,
                date,
                val(open),
                val(high),
                val(low),
                val(close),
                val(volume),
                val(price24h),
                val(change24h),
                val(volume24h),
                val(high24h),
                val(low24h)
        );
    }

    private String val(Double value) {
        return value == null ? "" : value.toString();
    }
}