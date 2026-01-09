package com.project.crypto.controller;

import com.project.crypto.model.TechnicalAnalysis;
import com.project.crypto.services.TechnicalAnalysisService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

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