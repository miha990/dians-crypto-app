package com.project.crypto.model;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class OnChain {

    private String symbol;
    private Long activeAddresses;
    private Long transactionsCount;
    private Double exchangeFlow;
    private Double hashRate;
    private Double tvl;
    private Double marketCap;
    private Double volume24h;
    private Double nvt;
    private Double mvrv;

}