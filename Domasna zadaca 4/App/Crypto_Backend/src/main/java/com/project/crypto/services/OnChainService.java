package com.project.crypto.services;

import com.project.crypto.model.OnChain;
import com.project.crypto.repository.CsvIO;
import com.project.crypto.services.parsers.OnChainCsvParser;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OnChainService {
    private final CsvIO repository;
    private final OnChainCsvParser csvParser;

    public List<OnChain> getAllOnChainData() {
        return repository.readLines("on_chain_analysis.csv").stream()
                .map(csvParser::parse).toList();
    }
}