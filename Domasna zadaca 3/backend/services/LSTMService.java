package com.project.crypto.services;

import com.project.crypto.model.LSTM;
import com.project.crypto.repository.LSTMRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class LSTMService {

    private final LSTMRepository repository;

    public LSTMService(LSTMRepository repository) {
        this.repository = repository;
    }

    public List<LSTM> getAllCoins() {
        return repository.findAll();
    }

    public LSTM getCoinBySymbol(String symbol) {
        return repository.findBySymbol(symbol);
    }
}