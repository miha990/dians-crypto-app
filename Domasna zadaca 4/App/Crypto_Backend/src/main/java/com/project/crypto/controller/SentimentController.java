package com.project.crypto.controller;


import com.project.crypto.model.Sentiment;
import com.project.crypto.services.SentimentService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class SentimentController {

    private final SentimentService service;

    public SentimentController(SentimentService service) {
        this.service = service;
    }

    @GetMapping("/api/sentiment")
    public List<Sentiment> getAllSentiments() {
        return service.getAllSentiments();
    }
}