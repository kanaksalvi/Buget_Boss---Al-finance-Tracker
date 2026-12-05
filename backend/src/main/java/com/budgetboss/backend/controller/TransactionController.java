package com.budgetboss.backend.controller;

import com.budgetboss.backend.dto.TransactionRequest;
import com.budgetboss.backend.dto.TransactionResponse;
import com.budgetboss.backend.service.TransactionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    @Autowired
    private TransactionService transactionService;

    @PostMapping
    public ResponseEntity<TransactionResponse> addTransaction(
            Principal principal,
            @RequestBody TransactionRequest request) {
        return ResponseEntity.ok(
                transactionService.addTransaction(principal.getName(), request)
        );
    }

    @GetMapping
    public ResponseEntity<List<TransactionResponse>> getTransactions(
            Principal principal) {
        return ResponseEntity.ok(
                transactionService.getUserTransactions(principal.getName())
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTransaction(Principal principal, @PathVariable Long id) {
        transactionService.deleteTransaction(principal.getName(), id);
        return ResponseEntity.noContent().build();
    }
}