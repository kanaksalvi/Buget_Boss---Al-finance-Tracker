package com.budgetboss.backend.repository;

import com.budgetboss.backend.model.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    List<Transaction> findByUserIdOrderByTransactionDateDesc(Long userId);

    // income minus expenses for one account; null when the account has no transactions
    @Query("select sum(case when t.type = com.budgetboss.backend.model.enums.TransactionType.INCOME then t.amount else -t.amount end) "
            + "from Transaction t where t.account.id = :accountId")
    BigDecimal netByAccount(@Param("accountId") Long accountId);

    // total expenses in a category between two dates; null when there are none
    @Query("select sum(t.amount) from Transaction t where t.user.id = :userId and t.category.id = :categoryId "
            + "and t.type = com.budgetboss.backend.model.enums.TransactionType.EXPENSE and t.transactionDate between :start and :end")
    BigDecimal expenseTotal(@Param("userId") Long userId, @Param("categoryId") Long categoryId,
                            @Param("start") LocalDate start, @Param("end") LocalDate end);

    @Modifying
    @Query("update Transaction t set t.account = null where t.account.id = :accountId")
    void detachAccount(@Param("accountId") Long accountId);
}
