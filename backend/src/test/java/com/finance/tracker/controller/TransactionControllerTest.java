package com.finance.tracker.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.finance.tracker.dto.TransactionResponse;
import com.finance.tracker.entity.Currency;
import com.finance.tracker.entity.TransactionType;
import com.finance.tracker.security.*;
import com.finance.tracker.service.FileStorageService;
import com.finance.tracker.service.TransactionService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Collections;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = TransactionController.class)
@AutoConfigureMockMvc(addFilters = false)
public class TransactionControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private TransactionService transactionService;

    @MockBean
    private FileStorageService fileStorageService;

    // Security Beans
    @MockBean
    private JwtAuthenticationFilter jwtAuthenticationFilter;
    @MockBean
    private RateLimitingFilter rateLimitingFilter;
    @MockBean
    private CustomOAuth2UserService customOAuth2UserService;
    @MockBean
    private OAuth2AuthenticationSuccessHandler oAuth2AuthenticationSuccessHandler;
    @MockBean
    private CustomUserDetailsService customUserDetailsService;
    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    @Test
    @WithMockUser(username = "1", roles = {"USER"})
    public void testGetTransactionById_Success() throws Exception {
        TransactionResponse response = TransactionResponse.builder()
                .id(1L)
                .amount(new BigDecimal("100.00"))
                .type(TransactionType.EXPENSE)
                .currency(Currency.USD)
                .transactionDate(LocalDate.now())
                .categoryName("Food")
                .build();

        // Standard mock user details logic requires mocking security context.
        // Since security filter chain is bypassed, SecurityUtils will fetch principal.
        // We'll mock the security principal in our method or we will simulate security.
        // In order to avoid mock security context failures in UserController and other controllers,
        // we can set a mock authentication before calling endpoints or verify that the service is called.
        // Let's set the mock principal inside our test!
        org.springframework.security.core.context.SecurityContextHolder.getContext().setAuthentication(
                new org.springframework.security.authentication.UsernamePasswordAuthenticationToken(
                        new UserPrincipal(1L, "user@example.com", "password", Collections.emptyList()),
                        null,
                        Collections.emptyList()
                )
        );

        when(transactionService.getTransactionById(1L, 1L)).thenReturn(response);

        mockMvc.perform(get("/api/transactions/1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.amount").value("100.0"));
    }

    @Test
    public void testDeleteTransaction_Success() throws Exception {
        org.springframework.security.core.context.SecurityContextHolder.getContext().setAuthentication(
                new org.springframework.security.authentication.UsernamePasswordAuthenticationToken(
                        new UserPrincipal(1L, "user@example.com", "password", Collections.emptyList()),
                        null,
                        Collections.emptyList()
                )
        );

        doNothing().when(transactionService).deleteTransaction(1L, 1L);

        mockMvc.perform(delete("/api/transactions/1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
        
        verify(transactionService, times(1)).deleteTransaction(1L, 1L);
    }
}
