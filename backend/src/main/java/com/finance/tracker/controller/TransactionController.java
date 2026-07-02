package com.finance.tracker.controller;

import com.finance.tracker.dto.ApiResponse;
import com.finance.tracker.dto.TransactionRequest;
import com.finance.tracker.dto.TransactionResponse;
import com.finance.tracker.entity.Currency;
import com.finance.tracker.entity.TransactionType;
import com.finance.tracker.service.FileStorageService;
import com.finance.tracker.service.TransactionService;
import com.finance.tracker.util.SecurityUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@Tag(name = "Transaction Management", description = "Endpoints for managing financial transactions (Income/Expenses) and receipts")
@SecurityRequirement(name = "bearerAuth")
public class TransactionController {

    private final TransactionService transactionService;
    private final FileStorageService fileStorageService;

    public TransactionController(TransactionService transactionService, FileStorageService fileStorageService) {
        this.transactionService = transactionService;
        this.fileStorageService = fileStorageService;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Create a new transaction with optional receipt (Image/PDF)")
    public ResponseEntity<ApiResponse<TransactionResponse>> createTransaction(
            @RequestPart("transaction") @Valid TransactionRequest request,
            @RequestPart(value = "receipt", required = false) MultipartFile receiptFile) {
        
        Long userId = SecurityUtils.getCurrentUserId();
        String receiptPath = null;
        if (receiptFile != null && !receiptFile.isEmpty()) {
            receiptPath = fileStorageService.storeFile(receiptFile);
        }

        TransactionResponse response = transactionService.createTransaction(userId, request, receiptPath);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Transaction created successfully", response));
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Update an existing transaction and optional receipt")
    public ResponseEntity<ApiResponse<TransactionResponse>> updateTransaction(
            @PathVariable Long id,
            @RequestPart("transaction") @Valid TransactionRequest request,
            @RequestPart(value = "receipt", required = false) MultipartFile receiptFile) {
        
        Long userId = SecurityUtils.getCurrentUserId();
        String receiptPath = null;
        if (receiptFile != null && !receiptFile.isEmpty()) {
            receiptPath = fileStorageService.storeFile(receiptFile);
        }

        TransactionResponse response = transactionService.updateTransaction(userId, id, request, receiptPath);
        return ResponseEntity.ok(ApiResponse.success("Transaction updated successfully", response));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Soft delete a transaction")
    public ResponseEntity<ApiResponse<Void>> deleteTransaction(@PathVariable Long id) {
        Long userId = SecurityUtils.getCurrentUserId();
        transactionService.deleteTransaction(userId, id);
        return ResponseEntity.ok(ApiResponse.success("Transaction deleted successfully"));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get transaction details by ID")
    public ResponseEntity<ApiResponse<TransactionResponse>> getTransactionById(@PathVariable Long id) {
        Long userId = SecurityUtils.getCurrentUserId();
        TransactionResponse response = transactionService.getTransactionById(userId, id);
        return ResponseEntity.ok(ApiResponse.success("Transaction retrieved successfully", response));
    }

    @GetMapping
    @Operation(summary = "Search, filter, paginate and sort transactions")
    public ResponseEntity<ApiResponse<Page<TransactionResponse>>> searchTransactions(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) TransactionType type,
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Currency currency,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "transactionDate") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction direction) {

        Long userId = SecurityUtils.getCurrentUserId();
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sortBy));
        Page<TransactionResponse> response = transactionService.searchTransactions(
                userId, categoryId, type, month, year, currency, search, pageable
        );

        return ResponseEntity.ok(ApiResponse.success("Transactions retrieved successfully", response));
    }
}
