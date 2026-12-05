package com.budgetboss.backend.dto;

import lombok.Getter;
import lombok.Setter;
import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
public class TransactionRequest {
    private BigDecimal amount;
    private String description;
    private LocalDate transactionDate;
    private Long categoryId;
    private String type;
    private Long accountId;
}