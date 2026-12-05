package com.budgetboss.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public class DebtDto {
    // kind: "debt" (you owe) or "credit" (owed to you)
    public record Request(String kind, String person, BigDecimal amount, BigDecimal paid,
                          LocalDate start, LocalDate due) {}

    public record Response(Long id, String kind, String person, BigDecimal amount, BigDecimal paid,
                           LocalDate start, LocalDate due) {}
}
