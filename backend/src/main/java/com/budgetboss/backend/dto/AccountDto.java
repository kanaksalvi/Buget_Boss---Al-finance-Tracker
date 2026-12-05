package com.budgetboss.backend.dto;

import java.math.BigDecimal;

public class AccountDto {
    public record Request(String name, String type, BigDecimal openingBalance) {}

    public record Response(Long id, String name, String type, BigDecimal balance) {}
}
