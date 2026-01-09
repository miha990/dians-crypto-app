package com.project.crypto.services.parsers;

@FunctionalInterface
public interface CsvRowParser<T> {
    T parse(String line);
}

// strategy pattern