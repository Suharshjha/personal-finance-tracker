package com.finance.tracker.dto;

import lombok.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardResponse {
    
    // Currency-wise totals: e.g. "USD" -> 1500.00
    private Map<String, BigDecimal> totalIncome;
    private Map<String, BigDecimal> totalExpense;
    private Map<String, BigDecimal> totalSavings;
    
    // Monthly Summary: list of monthly data
    private List<MonthlySummaryDto> monthlySummary;
    
    // Category-wise expenses: e.g. "Food" -> {"USD": 300, "INR": 5000}
    private Map<String, Map<String, BigDecimal>> categoryExpenses;
    
    // Top Spending Categories: list of category names sorted by amount (for primary currency or specific breakdown)
    private List<CategorySpendDto> topSpendingCategories;
    
    private List<TransactionResponse> recentTransactions;

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MonthlySummaryDto {
        private String monthYear; // e.g. "07-2026"
        private Map<String, BigDecimal> income;
        private Map<String, BigDecimal> expense;
        private Map<String, BigDecimal> savings;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CategorySpendDto {
        private String categoryName;
        private String currency;
        private BigDecimal totalAmount;
    }
}
