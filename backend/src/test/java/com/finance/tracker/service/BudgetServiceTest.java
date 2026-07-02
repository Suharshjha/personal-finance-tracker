package com.finance.tracker.service;

import com.finance.tracker.dto.BudgetRequest;
import com.finance.tracker.dto.BudgetResponse;
import com.finance.tracker.dto.BudgetStatusResponse;
import com.finance.tracker.entity.*;
import com.finance.tracker.exception.BadRequestException;
import com.finance.tracker.repository.BudgetRepository;
import com.finance.tracker.repository.CategoryRepository;
import com.finance.tracker.repository.TransactionRepository;
import com.finance.tracker.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class BudgetServiceTest {

    @Mock
    private BudgetRepository budgetRepository;
    @Mock
    private CategoryRepository categoryRepository;
    @Mock
    private TransactionRepository transactionRepository;
    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private BudgetService budgetService;

    private User user;
    private Category category;
    private Budget budget;

    @BeforeEach
    public void setup() {
        user = User.builder().id(1L).email("user@example.com").name("Test User").role(Role.USER).build();
        category = Category.builder().id(1L).name("Food").user(user).build();
        budget = Budget.builder()
                .id(1L)
                .amount(new BigDecimal("500.00"))
                .month(6)
                .year(2026)
                .category(category)
                .user(user)
                .build();
    }

    @Test
    public void testCreateBudget_Success() {
        BudgetRequest request = BudgetRequest.builder()
                .amount(new BigDecimal("500.00"))
                .month(6)
                .year(2026)
                .categoryId(1L)
                .build();

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(categoryRepository.findByIdAndUserId(1L, 1L)).thenReturn(Optional.of(category));
        when(budgetRepository.existsByUserIdAndCategoryIdAndMonthAndYear(1L, 1L, 6, 2026)).thenReturn(false);
        when(budgetRepository.save(any(Budget.class))).thenReturn(budget);

        BudgetResponse response = budgetService.createBudget(1L, request);

        assertNotNull(response);
        assertEquals(new BigDecimal("500.00"), response.getAmount());
        assertEquals(6, response.getMonth());
    }

    @Test
    public void testCreateBudget_Duplicate_ThrowsBadRequest() {
        BudgetRequest request = BudgetRequest.builder()
                .amount(new BigDecimal("500.00"))
                .month(6)
                .year(2026)
                .categoryId(1L)
                .build();

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(categoryRepository.findByIdAndUserId(1L, 1L)).thenReturn(Optional.of(category));
        when(budgetRepository.existsByUserIdAndCategoryIdAndMonthAndYear(1L, 1L, 6, 2026)).thenReturn(true);

        assertThrows(BadRequestException.class, () -> {
            budgetService.createBudget(1L, request);
        });
    }

    @Test
    public void testGetBudgetStatus() {
        when(budgetRepository.findByIdAndUserId(1L, 1L)).thenReturn(Optional.of(budget));
        // Return 0 expenses for calculateSpent
        when(transactionRepository.findAllByUserIdAndCategoryIdAndTypeAndDeletedFalseAndTransactionDateBetween(
                eq(1L), eq(1L), eq(TransactionType.EXPENSE), any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(new ArrayList<>());

        BudgetStatusResponse status = budgetService.getBudgetStatus(1L, 1L);

        assertNotNull(status);
        assertEquals(new BigDecimal("500.00"), status.getAmount());
        assertEquals(BigDecimal.ZERO, status.getTotalSpent());
        assertEquals(new BigDecimal("500.00"), status.getRemaining());
        assertEquals(BigDecimal.ZERO.setScale(2), status.getPercentageUsed());
    }
}
