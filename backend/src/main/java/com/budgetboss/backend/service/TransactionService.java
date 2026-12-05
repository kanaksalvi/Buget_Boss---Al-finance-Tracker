package com.budgetboss.backend.service;

import com.budgetboss.backend.dto.TransactionRequest;
import com.budgetboss.backend.dto.TransactionResponse;
import com.budgetboss.backend.model.Account;
import com.budgetboss.backend.model.Category;
import com.budgetboss.backend.model.Transaction;
import com.budgetboss.backend.model.User;
import com.budgetboss.backend.model.enums.TransactionType;
import com.budgetboss.backend.repository.AccountRepository;
import com.budgetboss.backend.repository.CategoryRepository;
import com.budgetboss.backend.repository.TransactionRepository;
import com.budgetboss.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class TransactionService {

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private AccountRepository accountRepository;

    public TransactionResponse addTransaction(String email, TransactionRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));
        if (category.getUser() != null
                && !category.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Category not found");
        }

        Account account = null;
        if (request.getAccountId() != null) {
            account = accountRepository.findById(request.getAccountId())
                    .filter(a -> a.getUser().getId().equals(user.getId()))
                    .orElseThrow(() -> new RuntimeException("Account not found"));
        }

        Transaction transaction = Transaction.builder()
                .user(user)
                .category(category)
                .account(account)
                .amount(request.getAmount())
                .description(request.getDescription())
                .transactionDate(request.getTransactionDate())
                .type(TransactionType.valueOf(request.getType()))
                .build();

        Transaction saved = transactionRepository.save(transaction);
        return mapToResponse(saved);
    }

    public List<TransactionResponse> getUserTransactions(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return transactionRepository
                .findByUserIdOrderByTransactionDateDesc(user.getId())
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public void deleteTransaction(String email, Long id) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Transaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Transaction not found"));

        if (!transaction.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Not allowed to delete this transaction");
        }

        transactionRepository.delete(transaction);
    }

    private TransactionResponse mapToResponse(Transaction t) {
        return new TransactionResponse(
                t.getId(),
                t.getAmount(),
                t.getDescription(),
                t.getTransactionDate(),
                t.getCategory().getName(),
                t.getType().name()
        );
    }
}