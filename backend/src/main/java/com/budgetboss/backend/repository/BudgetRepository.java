package com.budgetboss.backend.repository;

import com.budgetboss.backend.model.Budget;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BudgetRepository extends JpaRepository<Budget, Long> {
    List<Budget> findByUserIdOrderByStartDateDesc(Long userId);
}
