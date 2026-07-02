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
public class ReportResponse {
    private String reportType; // e.g. "Monthly", "Yearly", "Category", "Currency-wise"
    private String filterDescription;
    private Map<String, BigDecimal> totalIncome;
    private Map<String, BigDecimal> totalExpense;
    private Map<String, BigDecimal> totalSavings;
    
    // Category-wise totals in this report: category -> currency -> amount
    private Map<String, Map<String, BigDecimal>> categoryBreakdown;
    
    private List<TransactionResponse> transactions;
}
