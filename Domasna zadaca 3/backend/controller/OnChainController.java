package com.project.crypto.controller;


import com.project.crypto.model.OnChain;
import com.project.crypto.services.OnChainService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class OnChainController {

    private final OnChainService service;

    public OnChainController(OnChainService service) {
        this.service = service;
    }

    @GetMapping("/api/onchain")
    public List<OnChain> getAllOnChains() {
        return service.getAllOnChainData();
    }
}