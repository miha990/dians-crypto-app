package com.project.crypto.repository;

import com.project.crypto.model.CoinData;
import com.project.crypto.model.TechnicalAnalysis;
import org.springframework.stereotype.Repository;

import java.io.BufferedReader;
import java.io.FileReader;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Repository
public class TechnicalAnalysisRepository {

    public List<TechnicalAnalysis> readCsv(String csvFile) {
        List<TechnicalAnalysis> list = new ArrayList<>();

        try (BufferedReader br = new BufferedReader(new FileReader(csvFile))) {
            String header = br.readLine(); // Првата линија е header
            if (header == null) {
                throw new RuntimeException("CSV is empty: " + csvFile);
            }

            String line;
            while ((line = br.readLine()) != null) {
                if (line.trim().isEmpty()) continue;

                String[] cols = line.split(",", -1); // -1 за да не ги изгубиме празните колони

                TechnicalAnalysis ta = new TechnicalAnalysis();
                ta.setDate(LocalDate.parse(cols[0]));
                ta.setCoinId(cols[1]);
                ta.setSymbol(cols[2]);

                ta.setOpen(parseDouble(cols[3]));
                ta.setHigh(parseDouble(cols[4]));
                ta.setLow(parseDouble(cols[5]));
                ta.setClose(parseDouble(cols[6]));
                ta.setVolume(parseDouble(cols[7]));

                ta.setRsi14(parseDouble(cols[8]));
                ta.setMacd(parseDouble(cols[9]));
                ta.setMacdSignal(parseDouble(cols[10]));
                ta.setMacdHist(parseDouble(cols[11]));
                ta.setStochK(parseDouble(cols[12]));
                ta.setStochD(parseDouble(cols[13]));
                ta.setAdx14(parseDouble(cols[14]));
                ta.setPlusDI14(parseDouble(cols[15]));
                ta.setMinusDI14(parseDouble(cols[16]));
                ta.setCci20(parseDouble(cols[17]));

                ta.setSma20(parseDouble(cols[18]));
                ta.setSma50(parseDouble(cols[19]));
                ta.setEma20(parseDouble(cols[20]));
                ta.setEma50(parseDouble(cols[21]));
                ta.setWma20(parseDouble(cols[22]));
                ta.setWma50(parseDouble(cols[23]));
                ta.setBbMiddle(parseDouble(cols[24]));
                ta.setBbUpper(parseDouble(cols[25]));
                ta.setBbLower(parseDouble(cols[26]));
                ta.setVma20(parseDouble(cols[27]));
                ta.setVma50(parseDouble(cols[28]));

                ta.setRsiSignal(cols[29]);
                ta.setMacdSignalStr(cols[30]);
                ta.setStochSignal(cols[31]);
                ta.setAdxSignal(cols[32]);
                ta.setCciSignal(cols[33]);
                ta.setSmaCrossoverSignal(cols[34]);
                ta.setEmaCrossoverSignal(cols[35]);
                ta.setBbSignal(cols[36]);

                list.add(ta);
            }

        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("Error reading CSV file: " + csvFile, e);
        }

        return list;
    }

    private Double parseDouble(String value) {
        try {
            if (value == null || value.isEmpty()) return null;
            return Double.parseDouble(value);
        } catch (NumberFormatException e) {
            return null;
        }
    }
}
