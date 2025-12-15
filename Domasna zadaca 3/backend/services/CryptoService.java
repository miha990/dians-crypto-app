package com.project.crypto.services;

import com.project.crypto.model.CoinData;
import com.project.crypto.repository.CsvCryptoRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CryptoService {

    private final CsvCryptoRepository repo;

    public CryptoService(CsvCryptoRepository repo) {
        this.repo = repo;
    }

    public CoinData create(CoinData coin) {
        repo.save(coin);
        return coin;
    }

    public CoinData update(String coinId, String date, CoinData coin) {
        return repo.update(coinId, date, coin);
    }

    public void delete(String coinId, String date) {
        repo.delete(coinId, date);
    }

    public Optional<CoinData> getById(String coinId, String date) {
        return repo.findById(coinId, date);
    }

    public List<CoinData> getAll() {
        return repo.findAll();
    }
}
