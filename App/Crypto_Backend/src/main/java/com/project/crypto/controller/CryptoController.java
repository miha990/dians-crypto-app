package com.project.crypto.controller;

import com.project.crypto.model.CoinData;
import com.project.crypto.services.CryptoService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/coins")
@CrossOrigin(origins = {
        "http://localhost:3000",
        "https://clientdasjvm.z36.web.core.windows.net"
})
@RequiredArgsConstructor
public class CryptoController {

    private final CryptoService service;

    @GetMapping
    public List<CoinData> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
            System.out.println(">>> Controller /api/coins CALLED");
            System.out.println(">>> page=" + page + ", size=" + size);
        return service.getAllPaginated(page, size);
    }

    @GetMapping("/{id}/{date}")
    public Optional<CoinData> getById(@PathVariable String id, @PathVariable String date) {
        return service.getById(id, date);
    }

    @GetMapping("/history")
    public List<CoinData> getHistory(@RequestParam String symbol) {
        return service.getHistory(symbol);
    }
}