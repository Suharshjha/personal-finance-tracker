package com.finance.tracker.service;

import com.finance.tracker.dto.TransactionRequest;
import com.finance.tracker.dto.TransactionResponse;
import com.finance.tracker.entity.*;
import com.finance.tracker.exception.BadRequestException;
import com.finance.tracker.exception.ResourceNotFoundException;
import com.finance.tracker.mapper.EntityMapper;
import com.finance.tracker.repository.BudgetRepository;
import com.finance.tracker.repository.CategoryRepository;
import com.finance.tracker.repository.TransactionRepository;
import com.finance.tracker.repository.TransactionSpecification;
import com.finance.tracker.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.cache.annotation.CacheEvict;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final BudgetRepository budgetRepository;
    private final BudgetService budgetService;
    private final EmailService emailService;

    public TransactionService(
            TransactionRepository transactionRepository,
            CategoryRepository categoryRepository,
            UserRepository userRepository,
            BudgetRepository budgetRepository,
            BudgetService budgetService,
            EmailService emailService) {
        this.transactionRepository = transactionRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
        this.budgetRepository = budgetRepository;
        this.budgetService = budgetService;
        this.emailService = emailService;
    }

    @Transactional
    @CacheEvict(value = "dashboard", key = "#userId")
    public TransactionResponse createTransaction(Long userId, TransactionRequest request, String receiptPath) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Category category = categoryRepository.findByIdAndUserId(request.getCategoryId(), userId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found or access denied"));

        if (request.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Transaction amount must be positive and greater than zero");
        }

        Transaction transaction = Transaction.builder()
                .amount(request.getAmount())
                .type(request.getType())
                .currency(request.getCurrency())
                .description(request.getDescription())
                .transactionDate(request.getTransactionDate())
                .receiptPath(receiptPath)
                .category(category)
                .user(user)
                .deleted(false)
                .build();

        Transaction savedTransaction = transactionRepository.save(transaction);

        // Check if budget exceeded and notify
        checkBudgetAndNotify(userId, request.getCategoryId(), request.getTransactionDate(), user.getEmail());

        return EntityMapper.toTransactionResponse(savedTransaction);
    }

    @Transactional
    @CacheEvict(value = "dashboard", key = "#userId")
    public TransactionResponse updateTransaction(Long userId, Long transactionId, TransactionRequest request, String receiptPath) {
        Transaction transaction = transactionRepository.findByIdAndUserIdAndDeletedFalse(transactionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found or access denied"));

        Category category = categoryRepository.findByIdAndUserId(request.getCategoryId(), userId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found or access denied"));

        if (request.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Transaction amount must be positive and greater than zero");
        }

        transaction.setAmount(request.getAmount());
        transaction.setType(request.getType());
        transaction.setCurrency(request.getCurrency());
        transaction.setDescription(request.getDescription());
        transaction.setTransactionDate(request.getTransactionDate());
        transaction.setCategory(category);
        if (receiptPath != null) {
            transaction.setReceiptPath(receiptPath);
        }

        Transaction updatedTransaction = transactionRepository.save(transaction);

        // Check if budget exceeded and notify
        checkBudgetAndNotify(userId, request.getCategoryId(), request.getTransactionDate(), transaction.getUser().getEmail());

        return EntityMapper.toTransactionResponse(updatedTransaction);
    }

    @Transactional
    @CacheEvict(value = "dashboard", key = "#userId")
    public void deleteTransaction(Long userId, Long transactionId) {
        Transaction transaction = transactionRepository.findByIdAndUserIdAndDeletedFalse(transactionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found or access denied"));

        // Soft Delete
        transaction.setDeleted(true);
        transactionRepository.save(transaction);
    }

    @Transactional(readOnly = true)
    public TransactionResponse getTransactionById(Long userId, Long transactionId) {
        Transaction transaction = transactionRepository.findByIdAndUserIdAndDeletedFalse(transactionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found or access denied"));
        return EntityMapper.toTransactionResponse(transaction);
    }

    @Transactional(readOnly = true)
    public List<TransactionResponse> listTransactions(Long userId) {
        return transactionRepository.findAllByUserIdAndDeletedFalse(userId).stream()
                .map(EntityMapper::toTransactionResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Page<TransactionResponse> searchTransactions(
            Long userId,
            Long categoryId,
            TransactionType type,
            Integer month,
            Integer year,
            Currency currency,
            String search,
            Pageable pageable) {

        Specification<Transaction> spec = TransactionSpecification.getFilterSpecification(
                userId, categoryId, type, month, year, currency, search
        );

        return transactionRepository.findAll(spec, pageable).map(EntityMapper::toTransactionResponse);
    }

    private void checkBudgetAndNotify(Long userId, Long categoryId, LocalDate transactionDate, String userEmail) {
        int month = transactionDate.getMonthValue();
        int year = transactionDate.getYear();

        Optional<Budget> budgetOpt = budgetRepository.findByUserIdAndCategoryIdAndMonthAndYear(userId, categoryId, month, year);
        if (budgetOpt.isPresent()) {
            Budget budget = budgetOpt.get();
            BigDecimal totalSpent = budgetService.calculateSpent(userId, categoryId, month, year);

            if (totalSpent.compareTo(budget.getAmount()) > 0) {
                // Budget Exceeded! Send email alert
                emailService.sendBudgetExceededEmail(userEmail, budget.getCategory().getName(), budget.getAmount(), totalSpent);
            }
        }
    }
}
