package com.project.crypto.repository;

import com.project.crypto.model.OnChain;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Repository;

import java.io.*;
import java.nio.file.*;
import java.util.*;
import java.util.stream.Collectors;

@Repository
public class OnChainRepository {

    @Value("on_chain_analysis.csv")
    private String csvFile;

    @PostConstruct
    public void init() {
        Path path = Paths.get(csvFile);
        if (Files.notExists(path)) {
            try (BufferedWriter bw = Files.newBufferedWriter(path)) {
                bw.write("Symbol,Active_addresses,Transactions_count,Exchange_flow,Hash_rate,TVL,Market_cap,Volume_24h,NVT,MVRV");
                bw.newLine();
            } catch (IOException e) {
                throw new RuntimeException("Cannot create CSV file: " + csvFile, e);
            }
        }
    }

    private OnChain fromLine(String line) {
        String[] p = line.split(",", -1);
        try {
            return new OnChain(
                    p[0],
                    p[1].isEmpty() ? null : Long.parseLong(p[1]),
                    p[2].isEmpty() ? null : Long.parseLong(p[2]),
                    p[3].isEmpty() ? null : Double.parseDouble(p[3]),
                    p[4].isEmpty() ? null : Double.parseDouble(p[4]),
                    p[5].isEmpty() ? null : Double.parseDouble(p[5]),
                    p[6].isEmpty() ? null : Double.parseDouble(p[6]),
                    p[7].isEmpty() ? null : Double.parseDouble(p[7]),
                    p[8].isEmpty() ? null : Double.parseDouble(p[8]),
                    p[9].isEmpty() ? null : Double.parseDouble(p[9])
            );
        } catch (Exception e) {
            return null; // пропушти редот ако има грешка
        }
    }

    public synchronized List<OnChain> findAll() {
        try (BufferedReader br = Files.newBufferedReader(Paths.get(csvFile))) {
            return br.lines()
                    .skip(1)
                    .map(this::fromLine)
                    .filter(Objects::nonNull)
                    .collect(Collectors.toList());
        } catch (IOException e) {
            throw new RuntimeException("Failed to read CSV", e);
        }
    }
}