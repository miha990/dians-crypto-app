package com.project.crypto.services;

import com.project.crypto.model.Sentiment;
import com.project.crypto.repository.CsvIO;
import com.project.crypto.services.parsers.SentimentCsvParser;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SentimentService {
    private final CsvIO repository;
    private final SentimentCsvParser csvParser;

    public List<Sentiment> getAllSentiments() {
        return repository.readLines("scr.csv").stream()
                .map(csvParser::parse).toList();
    }
}