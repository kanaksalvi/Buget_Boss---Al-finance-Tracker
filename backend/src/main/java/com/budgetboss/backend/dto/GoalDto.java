package com.budgetboss.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public class GoalDto {
    // accountId may be null (goal covers all accounts)
    public record Request(String name, Long accountId, BigDecimal target, BigDecimal saved, LocalDate deadline) {}

    public record Response(Long id, String name, String account, BigDecimal target, BigDecimal saved,
                           LocalDate deadline, BigDecimal perMonth) {}
}
