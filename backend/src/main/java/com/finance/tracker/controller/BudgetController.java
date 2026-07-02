package com.finance.tracker.controller;

import com.finance.tracker.dto.ApiResponse;
import com.finance.tracker.dto.BudgetRequest;
import com.finance.tracker.dto.BudgetResponse;
import com.finance.tracker.dto.BudgetStatusResponse;
import com.finance.tracker.service.BudgetService;
import com.finance.tracker.util.SecurityUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/budgets")
@Tag(name = "Budget Management", description = "Endpoints for managing monthly category budgets and checking expenditures limits")
@SecurityRequirement(name = "bearerAuth")
public class BudgetController {

    private final BudgetService budgetService;

    public BudgetController(BudgetService budgetService) {
        this.budgetService = budgetService;
    }

    @PostMapping
    @Operation(summary = "Create a category budget for a month and year")
    public ResponseEntity<ApiResponse<BudgetResponse>> createBudget(@Valid @RequestBody BudgetRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        BudgetResponse response = budgetService.createBudget(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Budget created successfully", response));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a budget limit or category scope")
    public ResponseEntity<ApiResponse<BudgetResponse>> updateBudget(
            @PathVariable Long id,
            @Valid @RequestBody BudgetRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        BudgetResponse response = budgetService.updateBudget(userId, id, request);
        return ResponseEntity.ok(ApiResponse.success("Budget updated successfully", response));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a budget")
    public ResponseEntity<ApiResponse<Void>> deleteBudget(@PathVariable Long id) {
        Long userId = SecurityUtils.getCurrentUserId();
        budgetService.deleteBudget(userId, id);
        return ResponseEntity.ok(ApiResponse.success("Budget deleted successfully"));
    }

    @GetMapping
    @Operation(summary = "List all budgets of the user")
    public ResponseEntity<ApiResponse<List<BudgetResponse>>> listBudgets() {
        Long userId = SecurityUtils.getCurrentUserId();
        List<BudgetResponse> response = budgetService.listBudgets(userId);
        return ResponseEntity.ok(ApiResponse.success("Budgets retrieved successfully", response));
    }

    @GetMapping("/{id}/status")
    @Operation(summary = "Retrieve remaining budget limit, total spent, and percentage used metrics")
    public ResponseEntity<ApiResponse<BudgetStatusResponse>> getBudgetStatus(@PathVariable Long id) {
        Long userId = SecurityUtils.getCurrentUserId();
        BudgetStatusResponse response = budgetService.getBudgetStatus(userId, id);
        return ResponseEntity.ok(ApiResponse.success("Budget status retrieved successfully", response));
    }
}
