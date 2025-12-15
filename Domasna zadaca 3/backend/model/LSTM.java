package com.project.crypto.model;


public class LSTM {

    private String symbol;
    private double rmse;
    private double mape;
    private double r2;
    private double validationSamples;

    public LSTM() {}

    public LSTM(String symbol, double rmse, double mape, double r2, double validationSamples) {
        this.symbol = symbol;
        this.rmse = rmse;
        this.mape = mape;
        this.r2 = r2;
        this.validationSamples = validationSamples;
    }

    public String getSymbol() {
        return symbol;
    }

    public void setSymbol(String symbol) {
        this.symbol = symbol;
    }

    public double getRmse() {
        return rmse;
    }

    public void setRmse(double rmse) {
        this.rmse = rmse;
    }

    public double getMape() {
        return mape;
    }

    public void setMape(double mape) {
        this.mape = mape;
    }

    public double getR2() {
        return r2;
    }

    public void setR2(double r2) {
        this.r2 = r2;
    }

    public double getValidationSamples() {
        return validationSamples;
    }

    public void setValidationSamples(double validationSamples) {
        this.validationSamples = validationSamples;
    }
}