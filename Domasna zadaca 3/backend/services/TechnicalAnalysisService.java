package com.project.crypto.services;

import com.project.crypto.model.CoinData;
import com.project.crypto.model.TechnicalAnalysis;
import com.project.crypto.repository.TechnicalAnalysisRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class TechnicalAnalysisService {

    private final TechnicalAnalysisRepository repository;

    public TechnicalAnalysisService(TechnicalAnalysisRepository repository) {
        this.repository = repository;
    }

    public List<TechnicalAnalysis> getDailyAnalysis() {
        return repository.readCsv("output_daily_with_indicators.csv");
    }

    public List<TechnicalAnalysis> getWeeklyAnalysis() {
        return repository.readCsv("output_weekly_with_indicators.csv");
    }

    public List<TechnicalAnalysis> getMonthlyAnalysis() {
        return repository.readCsv("output_monthly_with_indicators.csv");
    }
}