package com.finance.tracker.dto;

import lombok.*;
import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BudgetStatusResponse {
    private Long id;
    private BigDecimal amount;
    private Integer month;
    private Integer year;
    private Long categoryId;
    private String categoryName;
    private BigDecimal totalSpent;
    private BigDecimal remaining;
    private BigDecimal percentageUsed;
}
