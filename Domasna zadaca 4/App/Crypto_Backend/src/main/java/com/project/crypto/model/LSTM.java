package com.project.crypto.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class LSTM {

    private String symbol;
    private double rmse;
    private double mape;
    private double r2;
    private double validationSamples;

}