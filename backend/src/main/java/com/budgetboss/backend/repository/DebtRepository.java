package com.budgetboss.backend.repository;

import com.budgetboss.backend.model.Debt;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DebtRepository extends JpaRepository<Debt, Long> {
    List<Debt> findByUserIdOrderByDueDateAsc(Long userId);
}
