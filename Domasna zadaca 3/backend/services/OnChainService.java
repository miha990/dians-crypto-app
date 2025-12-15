package com.project.crypto.services;

import com.project.crypto.model.OnChain;
import com.project.crypto.repository.OnChainRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class OnChainService {

    private final OnChainRepository repository;

    public OnChainService(OnChainRepository repository) {
        this.repository = repository;
    }

    public List<OnChain> getAllOnChainData() {
        return repository.findAll();
    }
}