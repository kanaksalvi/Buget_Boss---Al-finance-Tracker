package com.budgetboss.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public class BudgetDto {
    // period: a PeriodType name, e.g. "weekly" or "monthly"
    // start and end are optional: when missing, the current week or month is used
    public record Request(Long categoryId, String period, BigDecimal limit, LocalDate start, LocalDate end) {}

    public record Response(Long id, String category, String period, BigDecimal limit,
                           BigDecimal spent, LocalDate start, LocalDate end) {}
}
