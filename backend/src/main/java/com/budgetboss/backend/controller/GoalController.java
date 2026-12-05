package com.budgetboss.backend.controller;

import com.budgetboss.backend.dto.GoalDto;
import com.budgetboss.backend.service.GoalService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/goals")
public class GoalController {

    @Autowired
    private GoalService service;

    @GetMapping
    public ResponseEntity<List<GoalDto.Response>> list(Principal principal) {
        return ResponseEntity.ok(service.list(principal.getName()));
    }

    @PostMapping
    public ResponseEntity<GoalDto.Response> create(Principal principal, @RequestBody GoalDto.Request request) {
        return ResponseEntity.ok(service.create(principal.getName(), request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<GoalDto.Response> update(Principal principal, @PathVariable Long id,
                                                 @RequestBody GoalDto.Request request) {
        return ResponseEntity.ok(service.update(principal.getName(), id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(Principal principal, @PathVariable Long id) {
        service.delete(principal.getName(), id);
        return ResponseEntity.noContent().build();
    }
}
