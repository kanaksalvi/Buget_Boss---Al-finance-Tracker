package com.budgetboss.backend.service;

import com.budgetboss.backend.dto.AccountDto;
import com.budgetboss.backend.model.Account;
import com.budgetboss.backend.model.User;
import com.budgetboss.backend.repository.AccountRepository;
import com.budgetboss.backend.repository.GoalRepository;
import com.budgetboss.backend.repository.TransactionRepository;
import com.budgetboss.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class AccountService {

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private GoalRepository goalRepository;

    public List<AccountDto.Response> list(String email) {
        User user = userOf(email);
        return accountRepository.findByUserIdOrderByNameAsc(user.getId())
                .stream().map(this::toResponse).toList();
    }

    public AccountDto.Response create(String email, AccountDto.Request request) {
        User user = userOf(email);
        Account account = Account.builder()
                .user(user)
                .name(request.name())
                .type(request.type() == null ? "Bank" : request.type())
                .openingBalance(request.openingBalance() == null ? BigDecimal.ZERO : request.openingBalance())
                .build();
        return toResponse(accountRepository.save(account));
    }

    public AccountDto.Response update(String email, Long id, AccountDto.Request request) {
        Account account = owned(email, id);
        account.setName(request.name());
        if (request.type() != null) account.setType(request.type());
        if (request.openingBalance() != null) account.setOpeningBalance(request.openingBalance());
        return toResponse(accountRepository.save(account));
    }

    @Transactional
    public void delete(String email, Long id) {
        Account account = owned(email, id);
        // keep the transactions and goals, just unlink them from this account
        transactionRepository.detachAccount(id);
        goalRepository.detachAccount(id);
        accountRepository.delete(account);
    }

    private User userOf(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private Account owned(String email, Long id) {
        User user = userOf(email);
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        if (!account.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Account not found");
        }
        return account;
    }

    private AccountDto.Response toResponse(Account a) {
        BigDecimal net = transactionRepository.netByAccount(a.getId());
        BigDecimal balance = a.getOpeningBalance().add(net == null ? BigDecimal.ZERO : net);
        return new AccountDto.Response(a.getId(), a.getName(), a.getType(), balance);
    }
}
