package com.budgetboss.backend.controller;

import com.budgetboss.backend.model.User;
import com.budgetboss.backend.repository.CategoryRepository;
import com.budgetboss.backend.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    public record CategoryResponse(Long id, String name, String type,
                                   String color, String icon) {}

    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    public CategoryController(CategoryRepository categoryRepository,
                              UserRepository userRepository) {
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<List<CategoryResponse>> getCategories(Principal principal) {
        User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<CategoryResponse> result = categoryRepository
                .findByUserIdOrUserIsNull(user.getId())
                .stream()
                .map(c -> new CategoryResponse(c.getId(), c.getName(),
                        c.getType().name(), c.getColor(), c.getIcon()))
                .toList();

        return ResponseEntity.ok(result);
    }
}