package com.project.crypto.model;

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

    public CoinData() {}

    public CoinData(String coinId, String symbol, String date,
                    Double open, Double high, Double low, Double close,
                    Double volume, Double price24h, Double change24h,
                    Double volume24h, Double high24h, Double low24h) {
        this.coinId = coinId;
        this.symbol = symbol;
        this.date = date;
        this.open = open;
        this.high = high;
        this.low = low;
        this.close = close;
        this.volume = volume;
        this.price24h = price24h;
        this.change24h = change24h;
        this.volume24h = volume24h;
        this.high24h = high24h;
        this.low24h = low24h;
    }

    public String getCoinId() { return coinId; }
    public void setCoinId(String coinId) { this.coinId = coinId; }
    public String getSymbol() { return symbol; }
    public void setSymbol(String symbol) { this.symbol = symbol; }
    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }
    public Double getOpen() { return open; }
    public void setOpen(Double open) { this.open = open; }
    public Double getHigh() { return high; }
    public void setHigh(Double high) { this.high = high; }
    public Double getLow() { return low; }
    public void setLow(Double low) { this.low = low; }
    public Double getClose() { return close; }
    public void setClose(Double close) { this.close = close; }
    public Double getVolume() { return volume; }
    public void setVolume(Double volume) { this.volume = volume; }
    public Double getPrice24h() { return price24h; }
    public void setPrice24h(Double price24h) { this.price24h = price24h; }
    public Double getChange24h() { return change24h; }
    public void setChange24h(Double change24h) { this.change24h = change24h; }
    public Double getVolume24h() { return volume24h; }
    public void setVolume24h(Double volume24h) { this.volume24h = volume24h; }
    public Double getHigh24h() { return high24h; }
    public void setHigh24h(Double high24h) { this.high24h = high24h; }
    public Double getLow24h() { return low24h; }
    public void setLow24h(Double low24h) { this.low24h = low24h; }

}
