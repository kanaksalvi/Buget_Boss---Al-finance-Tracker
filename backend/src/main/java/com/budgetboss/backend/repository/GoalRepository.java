package com.budgetboss.backend.repository;

import com.budgetboss.backend.model.Goal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface GoalRepository extends JpaRepository<Goal, Long> {
    List<Goal> findByUserIdOrderByDeadlineAsc(Long userId);

    @Modifying
    @Query("update Goal g set g.account = null where g.account.id = :accountId")
    void detachAccount(@Param("accountId") Long accountId);
}
