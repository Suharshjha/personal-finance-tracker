package com.finance.tracker.controller;

import com.finance.tracker.dto.ApiResponse;
import com.finance.tracker.dto.TransactionResponse;
import com.finance.tracker.dto.UserResponse;
import com.finance.tracker.entity.Transaction;
import com.finance.tracker.entity.User;
import com.finance.tracker.mapper.EntityMapper;
import com.finance.tracker.repository.CategoryRepository;
import com.finance.tracker.repository.TransactionRepository;
import com.finance.tracker.repository.UserRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@Tag(name = "Admin Operations", description = "Endpoints restricted to administrator role for global system oversight and analytics")
@SecurityRequirement(name = "bearerAuth")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;
    private final CategoryRepository categoryRepository;

    public AdminController(
            UserRepository userRepository,
            TransactionRepository transactionRepository,
            CategoryRepository categoryRepository) {
        this.userRepository = userRepository;
        this.transactionRepository = transactionRepository;
        this.categoryRepository = categoryRepository;
    }

    @GetMapping("/users")
    @Operation(summary = "View all registered users in the system")
    public ResponseEntity<ApiResponse<List<UserResponse>>> viewAllUsers() {
        List<UserResponse> users = userRepository.findAll().stream()
                .map(EntityMapper::toUserResponse)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success("All users retrieved successfully", users));
    }

    @GetMapping("/transactions")
    @Operation(summary = "View all transactions (including soft-deleted) across the platform")
    public ResponseEntity<ApiResponse<List<TransactionResponse>>> viewAllTransactions() {
        List<TransactionResponse> transactions = transactionRepository.findAll().stream()
                .map(EntityMapper::toTransactionResponse)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success("All transactions retrieved successfully", transactions));
    }

    @GetMapping("/analytics")
    @Operation(summary = "Get global system analytical metrics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAnalytics() {
        long totalUsers = userRepository.count();
        long totalActiveTransactions = transactionRepository.findAll().stream().filter(t -> !t.isDeleted()).count();
        long totalDeletedTransactions = transactionRepository.findAll().stream().filter(Transaction::isDeleted).count();
        long totalCategories = categoryRepository.count();

        Map<String, Object> analytics = new HashMap<>();
        analytics.put("totalUsers", totalUsers);
        analytics.put("totalActiveTransactions", totalActiveTransactions);
        analytics.put("totalDeletedTransactions", totalDeletedTransactions);
        analytics.put("totalCategories", totalCategories);

        return ResponseEntity.ok(ApiResponse.success("Admin analytics retrieved successfully", analytics));
    }
}
