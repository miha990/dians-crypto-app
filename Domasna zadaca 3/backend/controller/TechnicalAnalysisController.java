package com.project.crypto.controller;

import com.project.crypto.model.CoinData;
import com.project.crypto.model.TechnicalAnalysis;
import com.project.crypto.services.TechnicalAnalysisService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/analysis")
public class TechnicalAnalysisController {

    private final TechnicalAnalysisService service;

    public TechnicalAnalysisController(TechnicalAnalysisService service) {
        this.service = service;
    }

    @GetMapping("/daily")
    public List<TechnicalAnalysis> getDailyAnalysis() {
        return service.getDailyAnalysis();
    }

    @GetMapping("/weekly")
    public List<TechnicalAnalysis> getWeeklyAnalysis() {
        return service.getWeeklyAnalysis();
    }

    @GetMapping("/monthly")
    public List<TechnicalAnalysis> getMonthlyAnalysis() {
        return service.getMonthlyAnalysis();
    }

}