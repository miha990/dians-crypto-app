package com.project.crypto.services;

import com.project.crypto.model.TechnicalAnalysis;
import com.project.crypto.repository.CsvIO;
import com.project.crypto.services.parsers.TechnicalAnalysisCsvParser;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TechnicalAnalysisService {
    private final CsvIO repository;
    private final TechnicalAnalysisCsvParser csvParser;

    public List<TechnicalAnalysis> getDailyAnalysis() { return load("output_daily_with_indicators.csv"); }
    public List<TechnicalAnalysis> getWeeklyAnalysis() { return load("output_weekly_with_indicators.csv"); }
    public List<TechnicalAnalysis> getMonthlyAnalysis() { return load("output_monthly_with_indicators.csv"); }

    private List<TechnicalAnalysis> load(String path) {
        return repository.readLines(path).stream().map(csvParser::parse).toList();
    }
}