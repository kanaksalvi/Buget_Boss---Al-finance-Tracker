package com.budgetboss.backend.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {

    private final JdbcTemplate jdbc;

    public DataSeeder(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public void run(String... args) {
        Integer count = jdbc.queryForObject(
                "SELECT COUNT(*) FROM categories WHERE user_id IS NULL", Integer.class);
        if (count != null && count > 0) return;

        String[][] defaults = {
                {"Food", "EXPENSE"}, {"Transport", "EXPENSE"},
                {"Shopping", "EXPENSE"}, {"Bills", "EXPENSE"},
                {"Entertainment", "EXPENSE"}, {"Salary", "INCOME"}
        };
        for (String[] c : defaults) {
            jdbc.update("INSERT INTO categories (name, type, created_at) VALUES (?, ?, now())",
                    c[0], c[1]);
        }
    }
}