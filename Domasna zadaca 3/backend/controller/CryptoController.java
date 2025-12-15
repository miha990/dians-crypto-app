package com.project.crypto.controller;

import com.project.crypto.model.CoinData;
import com.project.crypto.repository.CsvCryptoRepository;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.CrossOrigin;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/coins")
@CrossOrigin(origins = "http://localhost:3000")
public class CryptoController {

    private final CsvCryptoRepository repo;


    public CryptoController(CsvCryptoRepository repo) {
        this.repo = repo;
    }

    // GET /api/coins
    @GetMapping
    public List<CoinData> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {

        List<CoinData> allCoins = repo.findAll();
        int start = page * size;
        int end = Math.min(start + size, allCoins.size());

        if (start > allCoins.size()) {
            return List.of(); // празна листа ако page е надвор
        }

        return allCoins.subList(start, end);
    }


    // POST /api/coins
    @PostMapping
    public CoinData create(@RequestBody CoinData coin) {
        repo.save(coin);
        return coin;
    }

    @GetMapping("/{id}/{date}")
    public Optional<CoinData> getById(@PathVariable String id, @PathVariable String date) {
        return repo.findById(id, date);
    }

    @PutMapping("/{id}/{date}")
    public CoinData update(@PathVariable String id, @PathVariable String date, @RequestBody CoinData coin) {
        return repo.update(id, date, coin);
    }

    @DeleteMapping("/{id}/{date}")
    public void delete(@PathVariable String id, @PathVariable String date) {
        repo.delete(id, date);
    }

    @GetMapping("/history")
    public List<CoinData> getHistory(@RequestParam String symbol) {
        return repo.findHistoryBySymbol(symbol);
    }


}