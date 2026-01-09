//package com.project.crypto.controller;
//
//
//import com.project.crypto.model.LSTM;
//import com.project.crypto.services.LSTMService;
//import org.springframework.web.bind.annotation.*;
//
//import java.util.List;
//
//@RestController
//@RequestMapping("/api/lstm")
//public class LSTMController {
//
//    private final LSTMService service;
//
//    public LSTMController(LSTMService service) {
//        this.service = service;
//    }
//
//    @GetMapping
//    public List<LSTM> getAllCoins() {
//        return service.getAllCoins();
//    }
//
//    @GetMapping("/{symbol}")
//    public LSTM getCoinBySymbol(@PathVariable String symbol) {
//        return service.getCoinBySymbol(symbol);
//    }
//}

package com.project.crypto.controller;


import com.project.crypto.model.LSTM;
import com.project.crypto.services.LSTMService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api/lstm")
public class LSTMController {

    private final LSTMService service;

    @GetMapping
    public List<LSTM> getAllCoins() {
        return service.getAllCoins();
    }

    @GetMapping("/{symbol}")
    public LSTM getCoinBySymbol(@PathVariable String symbol) {
        return service.getCoinBySymbol(symbol);
    }
}
