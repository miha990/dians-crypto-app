package com.project.crypto.model;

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

    // Constructor
    public OnChain(String symbol, Long activeAddresses, Long transactionsCount, Double exchangeFlow,
                   Double hashRate, Double tvl, Double marketCap, Double volume24h, Double nvt, Double mvrv) {
        this.symbol = symbol;
        this.activeAddresses = activeAddresses;
        this.transactionsCount = transactionsCount;
        this.exchangeFlow = exchangeFlow;
        this.hashRate = hashRate;
        this.tvl = tvl;
        this.marketCap = marketCap;
        this.volume24h = volume24h;
        this.nvt = nvt;
        this.mvrv = mvrv;
    }

    public String getSymbol() { return symbol; }
    public void setSymbol(String symbol) { this.symbol = symbol; }
    public Long getActiveAddresses() { return activeAddresses; }
    public void setActiveAddresses(Long activeAddresses) { this.activeAddresses = activeAddresses; }
    public Long getTransactionsCount() { return transactionsCount; }
    public void setTransactionsCount(Long transactionsCount) { this.transactionsCount = transactionsCount; }
    public Double getExchangeFlow() { return exchangeFlow; }
    public void setExchangeFlow(Double exchangeFlow) { this.exchangeFlow = exchangeFlow; }
    public Double getHashRate() { return hashRate; }
    public void setHashRate(Double hashRate) { this.hashRate = hashRate; }
    public Double getTvl() { return tvl; }
    public void setTvl(Double tvl) { this.tvl = tvl; }
    public Double getMarketCap() { return marketCap; }
    public void setMarketCap(Double marketCap) { this.marketCap = marketCap; }
    public Double getVolume24h() { return volume24h; }
    public void setVolume24h(Double volume24h) { this.volume24h = volume24h; }
    public Double getNvt() { return nvt; }
    public void setNvt(Double nvt) { this.nvt = nvt; }
    public Double getMvrv() { return mvrv; }
    public void setMvrv(Double mvrv) { this.mvrv = mvrv; }
}