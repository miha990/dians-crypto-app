package com.project.crypto.controller;

import com.project.crypto.model.CoinData;
import com.project.crypto.services.CryptoService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/coins")
@CrossOrigin(origins = "http://localhost:3000")
@RequiredArgsConstructor
public class CryptoController {

    private final CryptoService service;

    @GetMapping
    public List<CoinData> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {

        return service.getAllPaginated(page, size);
    }

    @PostMapping
    public CoinData create(@RequestBody CoinData coin) {
        return service.create(coin);
    }

    @GetMapping("/{id}/{date}")
    public Optional<CoinData> getById(@PathVariable String id, @PathVariable String date) {
        return service.getById(id, date);
    }

    @PutMapping("/{id}/{date}")
    public CoinData update(@PathVariable String id, @PathVariable String date, @RequestBody CoinData updatedCoin) {
        return service.update(id, date, updatedCoin);
    }

    @DeleteMapping("/{id}/{date}")
    public void delete(@PathVariable String id, @PathVariable String date) {
        service.delete(id, date);
    }

    @GetMapping("/history")
    public List<CoinData> getHistory(@RequestParam String symbol) {
        return service.getHistory(symbol);
    }
}