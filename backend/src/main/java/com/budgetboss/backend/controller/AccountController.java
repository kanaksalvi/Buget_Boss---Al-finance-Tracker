package com.budgetboss.backend.controller;

import com.budgetboss.backend.dto.AccountDto;
import com.budgetboss.backend.service.AccountService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/accounts")
public class AccountController {

    @Autowired
    private AccountService service;

    @GetMapping
    public ResponseEntity<List<AccountDto.Response>> list(Principal principal) {
        return ResponseEntity.ok(service.list(principal.getName()));
    }

    @PostMapping
    public ResponseEntity<AccountDto.Response> create(Principal principal, @RequestBody AccountDto.Request request) {
        return ResponseEntity.ok(service.create(principal.getName(), request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AccountDto.Response> update(Principal principal, @PathVariable Long id,
                                                 @RequestBody AccountDto.Request request) {
        return ResponseEntity.ok(service.update(principal.getName(), id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(Principal principal, @PathVariable Long id) {
        service.delete(principal.getName(), id);
        return ResponseEntity.noContent().build();
    }
}
