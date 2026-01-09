package com.project.crypto.repository;

import org.springframework.stereotype.Repository;
import java.io.*;
import java.nio.file.*;
import java.util.List;
import java.util.stream.Stream;

@Repository
public class CsvIO {

    public synchronized List<String> readLines(String filePath) {
        Path path = Paths.get(filePath);
        if (!Files.exists(path))
            return List.of();

        try (Stream<String> lines = Files.lines(path)) {
            return lines.skip(1)
                    .filter(line -> !line.isBlank())
                    .toList();
        } catch (IOException e) {
            throw new RuntimeException("Error reading file: " + filePath, e);
        }
    }

    public synchronized void writeLines(String filePath, String header, List<String> lines) {
        try (BufferedWriter bw = Files.newBufferedWriter(Paths.get(filePath))) {
            bw.write(header);
            bw.newLine();
            for (String line : lines) {
                bw.write(line);
                bw.newLine();
            }
        } catch (IOException e) {
            throw new RuntimeException("Error writing to file: " + filePath, e);
        }
    }

    public synchronized void appendLine(String filePath, String line) {
        try (BufferedWriter bw = Files.newBufferedWriter(Paths.get(filePath), StandardOpenOption.APPEND)) {
            bw.write(line);
            bw.newLine();
        } catch (IOException e) {
            throw new RuntimeException("Error appending to file: " + filePath, e);
        }
    }

    public void initFile(String filePath, String header) {
        Path path = Paths.get(filePath);
        if (Files.notExists(path)) {
            try (BufferedWriter bw = Files.newBufferedWriter(path)) {
                bw.write(header);
                bw.newLine();
            } catch (IOException e) {
                throw new RuntimeException("Could not initialize file: " + filePath, e);
            }
        }
    }
}