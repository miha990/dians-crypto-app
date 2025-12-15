package com.project.crypto.repository;

import com.project.crypto.model.CoinData;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Repository;

import java.io.*;
import java.nio.file.*;
import java.util.*;
import java.util.stream.Collectors;

@Repository
public class CsvCryptoRepository {

    @Value("${csv.file:coins.csv}")
    private String csvFile;

    private final String HEADER = "Coin_ID,Symbol,Date,Open,High,Low,Close,Volume,Price_24h,Change_24h,Volume_24h,High_24h,Low_24h";

    @PostConstruct
    public void init() {
        Path path = Paths.get(csvFile);
        if (Files.notExists(path)) {
            try (BufferedWriter bw = Files.newBufferedWriter(path)) {
                bw.write(HEADER);
                bw.newLine();
            } catch (IOException e) {
                throw new RuntimeException("Cannot create CSV file: " + csvFile, e);
            }
        }
    }

    private CoinData fromLine(String line) {
        String[] p = line.split(",", -1);
        return new CoinData(
                p[0],
                p[1],
                p[2],
                p[3].isEmpty() ? null : Double.parseDouble(p[3]),
                p[4].isEmpty() ? null : Double.parseDouble(p[4]),
                p[5].isEmpty() ? null : Double.parseDouble(p[5]),
                p[6].isEmpty() ? null : Double.parseDouble(p[6]),
                p[7].isEmpty() ? null : Double.parseDouble(p[7]),
                p[8].isEmpty() ? null : Double.parseDouble(p[8]),
                p[9].isEmpty() ? null : Double.parseDouble(p[9]),
                p[10].isEmpty() ? null : Double.parseDouble(p[10]),
                p[11].isEmpty() ? null : Double.parseDouble(p[11]),
                p[12].isEmpty() ? null : Double.parseDouble(p[12])
        );
    }

    private String toLine(CoinData c) {
        return String.join(",",
                c.getCoinId(),
                c.getSymbol(),
                c.getDate(),
                c.getOpen() == null ? "" : c.getOpen().toString(),
                c.getHigh() == null ? "" : c.getHigh().toString(),
                c.getLow() == null ? "" : c.getLow().toString(),
                c.getClose() == null ? "" : c.getClose().toString(),
                c.getVolume() == null ? "" : c.getVolume().toString(),
                c.getPrice24h() == null ? "" : c.getPrice24h().toString(),
                c.getChange24h() == null ? "" : c.getChange24h().toString(),
                c.getVolume24h() == null ? "" : c.getVolume24h().toString(),
                c.getHigh24h() == null ? "" : c.getHigh24h().toString(),
                c.getLow24h() == null ? "" : c.getLow24h().toString()
        );
    }

    public synchronized List<CoinData> findAll() {
        try (BufferedReader br = Files.newBufferedReader(Paths.get(csvFile))) {
            return br.lines()
                    .skip(1)
                    .filter(l -> !l.trim().isEmpty())
                    .map(this::fromLine)
                    .collect(Collectors.toList());
        } catch (IOException e) {
            throw new RuntimeException("Failed to read CSV", e);
        }
    }

    public synchronized void save(CoinData coin) {
        try (BufferedWriter bw = Files.newBufferedWriter(Paths.get(csvFile), StandardOpenOption.APPEND)) {
            bw.write(toLine(coin));
            bw.newLine();
        } catch (IOException e) {
            throw new RuntimeException("Failed to write CSV", e);
        }
    }

    public synchronized Optional<CoinData> findById(String coinId, String date) {
        return findAll().stream()
                .filter(c -> c.getCoinId().equals(coinId) && c.getDate().equals(date))
                .findFirst();
    }

    public synchronized CoinData update(String coinId, String date, CoinData updated) {
        List<CoinData> all = findAll();
        boolean found = false;

        for (int i = 0; i < all.size(); i++) {
            CoinData c = all.get(i);
            if (c.getCoinId().equals(coinId) && c.getDate().equals(date)) {
                all.set(i, updated);
                found = true;
                break;
            }
        }

        if (!found) throw new RuntimeException("Coin not found: " + coinId + " on date " + date);

        writeAll(all);
        return updated;
    }

    public synchronized void delete(String coinId, String date) {
        List<CoinData> all = findAll();
        boolean removed = all.removeIf(c -> c.getCoinId().equals(coinId) && c.getDate().equals(date));

        if (!removed) throw new RuntimeException("Coin not found: " + coinId + " on date " + date);

        writeAll(all);
    }

   /* public List<CoinData> findHistoryBySymbol(String symbol) {
        String normalizedSymbol = symbol.toUpperCase();

        return findAll().stream()
                .filter(c -> c.getSymbol() != null &&
                        (c.getSymbol().equalsIgnoreCase(normalizedSymbol) ||
                                c.getSymbol().startsWith(normalizedSymbol))) // BTC → BTCUSDT
                .sorted(Comparator.comparing(CoinData::getDate))
                .toList();
    }

    */

    public synchronized List<CoinData> findHistoryBySymbol(String symbol) {
        String baseSymbol = symbol
                .replace("USDT", "")
                .replace("BUSD", "")
                .replace("USDC", "");
        return findAll().stream()
                .filter(c -> c.getSymbol().equalsIgnoreCase(baseSymbol))
                .collect(Collectors.toList());
    }




    private void writeAll(List<CoinData> all) {
        try (BufferedWriter bw = Files.newBufferedWriter(Paths.get(csvFile))) {
            bw.write(HEADER);
            bw.newLine();
            for (CoinData c : all) {
                bw.write(toLine(c));
                bw.newLine();
            }
        } catch (IOException e) {
            throw new RuntimeException("Failed to write CSV", e);
        }
    }
}
