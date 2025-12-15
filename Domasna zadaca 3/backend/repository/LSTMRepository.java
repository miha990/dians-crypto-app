package com.project.crypto.repository;


import com.project.crypto.model.LSTM;
import org.springframework.stereotype.Repository;

import java.io.BufferedReader;
import java.io.FileReader;
import java.util.ArrayList;
import java.util.List;

@Repository
public class LSTMRepository {

    private final String filePath = "LSTM_output.csv";

    public List<LSTM> findAll() {
        List<LSTM> coins = new ArrayList<>();

        try (BufferedReader br = new BufferedReader(new FileReader(filePath))) {
            String line;
            br.readLine(); // прескокни ја header линијата
            while ((line = br.readLine()) != null) {
                String[] values = line.split(",");
                if(values.length < 5) continue;

                LSTM lstm = new LSTM(
                        values[0],
                        Double.parseDouble(values[1]),
                        Double.parseDouble(values[2]),
                        Double.parseDouble(values[3]),
                        Double.parseDouble(values[4])
                );
                coins.add(lstm);
            }
        } catch (Exception e) {
            e.printStackTrace();
        }

        return coins;
    }

    public LSTM findBySymbol(String symbol) {
        return findAll().stream()
                .filter(c -> c.getSymbol().equalsIgnoreCase(symbol))
                .findFirst()
                .orElse(null);
    }
}