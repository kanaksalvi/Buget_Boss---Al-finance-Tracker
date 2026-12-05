package com.budgetboss.backend.service;

import com.budgetboss.backend.dto.GoalDto;
import com.budgetboss.backend.model.Account;
import com.budgetboss.backend.model.Goal;
import com.budgetboss.backend.model.User;
import com.budgetboss.backend.repository.AccountRepository;
import com.budgetboss.backend.repository.GoalRepository;
import com.budgetboss.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class GoalService {

    @Autowired
    private GoalRepository goalRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AccountRepository accountRepository;

    public List<GoalDto.Response> list(String email) {
        User user = userOf(email);
        return goalRepository.findByUserIdOrderByDeadlineAsc(user.getId())
                .stream().map(this::toResponse).toList();
    }

    public GoalDto.Response create(String email, GoalDto.Request request) {
        User user = userOf(email);
        Goal goal = Goal.builder()
                .user(user)
                .account(accountFor(user, request.accountId()))
                .name(request.name())
                .targetAmount(request.target())
                .savedAmount(request.saved() == null ? BigDecimal.ZERO : request.saved())
                .deadline(request.deadline())
                .build();
        return toResponse(goalRepository.save(goal));
    }

    public GoalDto.Response update(String email, Long id, GoalDto.Request request) {
        User user = userOf(email);
        Goal goal = owned(user, id);
        goal.setName(request.name());
        goal.setAccount(accountFor(user, request.accountId()));
        goal.setTargetAmount(request.target());
        if (request.saved() != null) goal.setSavedAmount(request.saved());
        goal.setDeadline(request.deadline());
        return toResponse(goalRepository.save(goal));
    }

    public void delete(String email, Long id) {
        goalRepository.delete(owned(userOf(email), id));
    }

    private User userOf(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private Goal owned(User user, Long id) {
        Goal goal = goalRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Goal not found"));
        if (!goal.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Goal not found");
        }
        return goal;
    }

    private Account accountFor(User user, Long accountId) {
        if (accountId == null) return null;
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        if (!account.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Account not found");
        }
        return account;
    }

    private GoalDto.Response toResponse(Goal g) {
        BigDecimal remaining = g.getTargetAmount().subtract(g.getSavedAmount());
        BigDecimal perMonth = BigDecimal.ZERO;
        if (remaining.signum() > 0) {
            long months = Math.max(1, ChronoUnit.MONTHS.between(LocalDate.now(), g.getDeadline()));
            perMonth = remaining.divide(BigDecimal.valueOf(months), 2, RoundingMode.HALF_UP);
        }
        return new GoalDto.Response(
                g.getId(),
                g.getName(),
                g.getAccount() == null ? "All accounts" : g.getAccount().getName(),
                g.getTargetAmount(),
                g.getSavedAmount(),
                g.getDeadline(),
                perMonth
        );
    }
}
