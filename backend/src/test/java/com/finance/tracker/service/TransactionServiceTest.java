package com.finance.tracker.service;

import com.finance.tracker.dto.TransactionRequest;
import com.finance.tracker.dto.TransactionResponse;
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
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class TransactionServiceTest {

    @Mock
    private TransactionRepository transactionRepository;
    @Mock
    private CategoryRepository categoryRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private BudgetRepository budgetRepository;
    @Mock
    private BudgetService budgetService;
    @Mock
    private EmailService emailService;

    @InjectMocks
    private TransactionService transactionService;

    private User user;
    private Category category;
    private Transaction transaction;

    @BeforeEach
    public void setup() {
        user = User.builder().id(1L).email("user@example.com").name("Test User").role(Role.USER).build();
        category = Category.builder().id(1L).name("Food").user(user).build();
        transaction = Transaction.builder()
                .id(1L)
                .amount(new BigDecimal("100.00"))
                .type(TransactionType.EXPENSE)
                .currency(Currency.USD)
                .transactionDate(LocalDate.now())
                .category(category)
                .user(user)
                .deleted(false)
                .build();
    }

    @Test
    public void testCreateTransaction_Success() {
        TransactionRequest request = TransactionRequest.builder()
                .amount(new BigDecimal("100.00"))
                .type(TransactionType.EXPENSE)
                .currency(Currency.USD)
                .transactionDate(LocalDate.now())
                .categoryId(1L)
                .build();

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(categoryRepository.findByIdAndUserId(1L, 1L)).thenReturn(Optional.of(category));
        when(transactionRepository.save(any(Transaction.class))).thenReturn(transaction);

        TransactionResponse response = transactionService.createTransaction(1L, request, null);

        assertNotNull(response);
        assertEquals(new BigDecimal("100.00"), response.getAmount());
        assertEquals("Food", response.getCategoryName());
        verify(transactionRepository, times(1)).save(any(Transaction.class));
    }

    @Test
    public void testCreateTransaction_NegativeAmount_ThrowsBadRequest() {
        TransactionRequest request = TransactionRequest.builder()
                .amount(new BigDecimal("-50.00"))
                .type(TransactionType.EXPENSE)
                .currency(Currency.USD)
                .transactionDate(LocalDate.now())
                .categoryId(1L)
                .build();

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(categoryRepository.findByIdAndUserId(1L, 1L)).thenReturn(Optional.of(category));

        assertThrows(BadRequestException.class, () -> {
            transactionService.createTransaction(1L, request, null);
        });
    }

    @Test
    public void testDeleteTransaction_SoftDeletes() {
        when(transactionRepository.findByIdAndUserIdAndDeletedFalse(1L, 1L)).thenReturn(Optional.of(transaction));

        transactionService.deleteTransaction(1L, 1L);

        assertTrue(transaction.isDeleted());
        verify(transactionRepository, times(1)).save(transaction);
    }
}
