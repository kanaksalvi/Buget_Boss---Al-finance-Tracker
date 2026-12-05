package com.budgetboss.backend.controller;

import com.budgetboss.backend.dto.BudgetDto;
import com.budgetboss.backend.service.BudgetService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/budgets")
public class BudgetController {

    @Autowired
    private BudgetService service;

    @GetMapping
    public ResponseEntity<List<BudgetDto.Response>> list(Principal principal) {
        return ResponseEntity.ok(service.list(principal.getName()));
    }

    @PostMapping
    public ResponseEntity<BudgetDto.Response> create(Principal principal, @RequestBody BudgetDto.Request request) {
        return ResponseEntity.ok(service.create(principal.getName(), request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<BudgetDto.Response> update(Principal principal, @PathVariable Long id,
                                                 @RequestBody BudgetDto.Request request) {
        return ResponseEntity.ok(service.update(principal.getName(), id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(Principal principal, @PathVariable Long id) {
        service.delete(principal.getName(), id);
        return ResponseEntity.noContent().build();
    }
}
