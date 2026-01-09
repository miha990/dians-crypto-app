package com.project.crypto.repository;

import org.springframework.stereotype.Repository;

import java.io.*;
import java.nio.file.*;
import java.util.List;
import java.util.stream.Stream;

@Repository
public class CsvIO {

    public synchronized List<String> readLines(String filePath) {
        System.out.println(">>> CsvIO.readLines CALLED");
        System.out.println(">>> filePath = " + filePath);

        InputStream is = getClass()
                .getClassLoader()
                .getResourceAsStream(filePath);

        System.out.println(">>> resource stream = " + (is != null));

        if (is == null) {
            System.out.println(">>> CSV RESOURCE NOT FOUND");
            return List.of();
        }

        try (BufferedReader reader = new BufferedReader(new InputStreamReader(is))) {
            List<String> lines = reader.lines().toList();
            System.out.println(">>> RAW CSV LINE COUNT = " + lines.size());

            return lines.stream()
                    .skip(1)
                    .filter(line -> !line.isBlank())
                    .toList();
        } catch (IOException e) {
            throw new RuntimeException(e);
        }
    }
}