package com.budgetboss.backend.service;

import com.budgetboss.backend.dto.DebtDto;
import com.budgetboss.backend.model.Debt;
import com.budgetboss.backend.model.User;
import com.budgetboss.backend.model.enums.DebtKind;
import com.budgetboss.backend.repository.DebtRepository;
import com.budgetboss.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class DebtService {

    @Autowired
    private DebtRepository debtRepository;

    @Autowired
    private UserRepository userRepository;

    public List<DebtDto.Response> list(String email) {
        User user = userOf(email);
        return debtRepository.findByUserIdOrderByDueDateAsc(user.getId())
                .stream().map(this::toResponse).toList();
    }

    public DebtDto.Response create(String email, DebtDto.Request request) {
        User user = userOf(email);
        Debt debt = Debt.builder()
                .user(user)
                .kind(DebtKind.valueOf(request.kind().toUpperCase()))
                .person(request.person())
                .amount(request.amount())
                .paidAmount(request.paid() == null ? BigDecimal.ZERO : request.paid())
                .startDate(request.start())
                .dueDate(request.due())
                .build();
        return toResponse(debtRepository.save(debt));
    }

    public DebtDto.Response update(String email, Long id, DebtDto.Request request) {
        Debt debt = owned(userOf(email), id);
        debt.setKind(DebtKind.valueOf(request.kind().toUpperCase()));
        debt.setPerson(request.person());
        debt.setAmount(request.amount());
        if (request.paid() != null) debt.setPaidAmount(request.paid());
        debt.setStartDate(request.start());
        debt.setDueDate(request.due());
        return toResponse(debtRepository.save(debt));
    }

    public void delete(String email, Long id) {
        debtRepository.delete(owned(userOf(email), id));
    }

    private User userOf(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private Debt owned(User user, Long id) {
        Debt debt = debtRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Debt not found"));
        if (!debt.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Debt not found");
        }
        return debt;
    }

    private DebtDto.Response toResponse(Debt d) {
        return new DebtDto.Response(
                d.getId(),
                d.getKind().name().toLowerCase(),
                d.getPerson(),
                d.getAmount(),
                d.getPaidAmount(),
                d.getStartDate(),
                d.getDueDate()
        );
    }
}
