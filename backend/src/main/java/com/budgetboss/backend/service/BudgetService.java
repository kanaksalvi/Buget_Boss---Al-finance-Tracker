package com.budgetboss.backend.service;

import com.budgetboss.backend.dto.BudgetDto;
import com.budgetboss.backend.model.Budget;
import com.budgetboss.backend.model.Category;
import com.budgetboss.backend.model.User;
import com.budgetboss.backend.model.enums.PeriodType;
import com.budgetboss.backend.repository.BudgetRepository;
import com.budgetboss.backend.repository.CategoryRepository;
import com.budgetboss.backend.repository.TransactionRepository;
import com.budgetboss.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.List;

@Service
public class BudgetService {

    @Autowired
    private BudgetRepository budgetRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    public List<BudgetDto.Response> list(String email) {
        User user = userOf(email);
        return budgetRepository.findByUserIdOrderByStartDateDesc(user.getId())
                .stream().map(this::toResponse).toList();
    }

    public BudgetDto.Response create(String email, BudgetDto.Request request) {
        User user = userOf(email);
        PeriodType period = PeriodType.valueOf(request.period().toUpperCase());
        LocalDate[] range = rangeFor(period, request.start(), request.end());
        Budget budget = Budget.builder()
                .user(user)
                .category(categoryFor(user, request.categoryId()))
                .amount(request.limit())
                .periodType(period)
                .startDate(range[0])
                .endDate(range[1])
                .build();
        return toResponse(budgetRepository.save(budget));
    }

    public BudgetDto.Response update(String email, Long id, BudgetDto.Request request) {
        User user = userOf(email);
        Budget budget = owned(user, id);
        PeriodType period = PeriodType.valueOf(request.period().toUpperCase());
        budget.setCategory(categoryFor(user, request.categoryId()));
        budget.setAmount(request.limit());
        budget.setPeriodType(period);
        if (request.start() != null && request.end() != null) {
            budget.setStartDate(request.start());
            budget.setEndDate(request.end());
        }
        return toResponse(budgetRepository.save(budget));
    }

    public void delete(String email, Long id) {
        budgetRepository.delete(owned(userOf(email), id));
    }

    private User userOf(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private Budget owned(User user, Long id) {
        Budget budget = budgetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Budget not found"));
        if (!budget.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Budget not found");
        }
        return budget;
    }

    private Category categoryFor(User user, Long categoryId) {
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new RuntimeException("Category not found"));
        if (category.getUser() != null && !category.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Category not found");
        }
        return category;
    }

    // Uses the dates the client sent; otherwise the current week (Mon-Sun) or month.
    private LocalDate[] rangeFor(PeriodType period, LocalDate start, LocalDate end) {
        if (start != null && end != null) return new LocalDate[]{start, end};
        LocalDate today = LocalDate.now();
        if ("WEEKLY".equals(period.name())) {
            LocalDate monday = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
            return new LocalDate[]{monday, monday.plusDays(6)};
        }
        return new LocalDate[]{today.withDayOfMonth(1), today.with(TemporalAdjusters.lastDayOfMonth())};
    }

    private BudgetDto.Response toResponse(Budget b) {
        BigDecimal spent = transactionRepository.expenseTotal(
                b.getUser().getId(), b.getCategory().getId(), b.getStartDate(), b.getEndDate());
        return new BudgetDto.Response(
                b.getId(),
                b.getCategory().getName(),
                b.getPeriodType().name().toLowerCase(),
                b.getAmount(),
                spent == null ? BigDecimal.ZERO : spent,
                b.getStartDate(),
                b.getEndDate()
        );
    }
}
