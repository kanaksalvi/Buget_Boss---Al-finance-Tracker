package com.budgetboss.backend.controller;

import com.budgetboss.backend.dto.DebtDto;
import com.budgetboss.backend.service.DebtService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/debts")
public class DebtController {

    @Autowired
    private DebtService service;

    @GetMapping
    public ResponseEntity<List<DebtDto.Response>> list(Principal principal) {
        return ResponseEntity.ok(service.list(principal.getName()));
    }

    @PostMapping
    public ResponseEntity<DebtDto.Response> create(Principal principal, @RequestBody DebtDto.Request request) {
        return ResponseEntity.ok(service.create(principal.getName(), request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<DebtDto.Response> update(Principal principal, @PathVariable Long id,
                                                 @RequestBody DebtDto.Request request) {
        return ResponseEntity.ok(service.update(principal.getName(), id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(Principal principal, @PathVariable Long id) {
        service.delete(principal.getName(), id);
        return ResponseEntity.noContent().build();
    }
}
