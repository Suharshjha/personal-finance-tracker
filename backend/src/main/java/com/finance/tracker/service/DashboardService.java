package com.finance.tracker.service;

import com.finance.tracker.dto.DashboardResponse;
import com.finance.tracker.dto.TransactionResponse;
import com.finance.tracker.entity.Transaction;
import com.finance.tracker.entity.TransactionType;
import com.finance.tracker.mapper.EntityMapper;
import com.finance.tracker.repository.TransactionRepository;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final TransactionRepository transactionRepository;

    public DashboardService(TransactionRepository transactionRepository) {
        this.transactionRepository = transactionRepository;
    }

    @Cacheable(value = "dashboard", key = "#userId")
    @Transactional(readOnly = true)
    public DashboardResponse getDashboardData(Long userId) {
        List<Transaction> transactions = transactionRepository.findAllByUserIdAndDeletedFalse(userId);

        // Grouping variables
        Map<String, BigDecimal> totalIncome = new HashMap<>();
        Map<String, BigDecimal> totalExpense = new HashMap<>();
        Map<String, BigDecimal> totalSavings = new HashMap<>();

        // 1. Calculate Totals currency-wise
        for (Transaction t : transactions) {
            String currency = t.getCurrency().name();
            BigDecimal amount = t.getAmount();

            if (t.getType() == TransactionType.INCOME) {
                totalIncome.put(currency, totalIncome.getOrDefault(currency, BigDecimal.ZERO).add(amount));
            } else {
                totalExpense.put(currency, totalExpense.getOrDefault(currency, BigDecimal.ZERO).add(amount));
            }
        }

        // Calculate Savings = Income - Expense
        Set<String> currencies = new HashSet<>();
        currencies.addAll(totalIncome.keySet());
        currencies.addAll(totalExpense.keySet());
        for (String cur : currencies) {
            BigDecimal inc = totalIncome.getOrDefault(cur, BigDecimal.ZERO);
            BigDecimal exp = totalExpense.getOrDefault(cur, BigDecimal.ZERO);
            totalSavings.put(cur, inc.subtract(exp));
        }

        // 2. Category-wise Expenses: category -> currency -> amount
        Map<String, Map<String, BigDecimal>> categoryExpenses = new HashMap<>();
        for (Transaction t : transactions) {
            if (t.getType() == TransactionType.EXPENSE) {
                String catName = t.getCategory().getName();
                String cur = t.getCurrency().name();
                BigDecimal amt = t.getAmount();

                categoryExpenses.putIfAbsent(catName, new HashMap<>());
                Map<String, BigDecimal> curMap = categoryExpenses.get(catName);
                curMap.put(cur, curMap.getOrDefault(cur, BigDecimal.ZERO).add(amt));
            }
        }

        // 3. Top Spending Categories (sorted overall per currency)
        List<DashboardResponse.CategorySpendDto> topSpending = new ArrayList<>();
        categoryExpenses.forEach((catName, curMap) -> {
            curMap.forEach((cur, amount) -> {
                topSpending.add(DashboardResponse.CategorySpendDto.builder()
                        .categoryName(catName)
                        .currency(cur)
                        .totalAmount(amount)
                        .build());
            });
        });
        topSpending.sort((a, b) -> b.getTotalAmount().compareTo(a.getTotalAmount()));
        List<DashboardResponse.CategorySpendDto> topCategories = topSpending.stream()
                .limit(5)
                .collect(Collectors.toList());

        // 4. Monthly Summary (Income/Expense/Savings per Month-Year and Currency)
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MM-yyyy");
        Map<String, List<Transaction>> groupedByMonth = transactions.stream()
                .collect(Collectors.groupingBy(t -> t.getTransactionDate().format(formatter)));

        List<DashboardResponse.MonthlySummaryDto> monthlySummary = new ArrayList<>();
        groupedByMonth.forEach((monthYear, monthTransactions) -> {
            Map<String, BigDecimal> mIncome = new HashMap<>();
            Map<String, BigDecimal> mExpense = new HashMap<>();
            Map<String, BigDecimal> mSavings = new HashMap<>();

            for (Transaction t : monthTransactions) {
                String cur = t.getCurrency().name();
                BigDecimal amt = t.getAmount();
                if (t.getType() == TransactionType.INCOME) {
                    mIncome.put(cur, mIncome.getOrDefault(cur, BigDecimal.ZERO).add(amt));
                } else {
                    mExpense.put(cur, mExpense.getOrDefault(cur, BigDecimal.ZERO).add(amt));
                }
            }

            Set<String> mCurrencies = new HashSet<>();
            mCurrencies.addAll(mIncome.keySet());
            mCurrencies.addAll(mExpense.keySet());
            for (String cur : mCurrencies) {
                BigDecimal inc = mIncome.getOrDefault(cur, BigDecimal.ZERO);
                BigDecimal exp = mExpense.getOrDefault(cur, BigDecimal.ZERO);
                mSavings.put(cur, inc.subtract(exp));
            }

            monthlySummary.add(DashboardResponse.MonthlySummaryDto.builder()
                    .monthYear(monthYear)
                    .income(mIncome)
                    .expense(mExpense)
                    .savings(mSavings)
                    .build());
        });
        // Sort monthly summary chronologically or latest first
        monthlySummary.sort((a, b) -> b.getMonthYear().compareTo(a.getMonthYear()));

        // 5. Recent 5 Transactions
        List<TransactionResponse> recentTransactions = transactions.stream()
                .sorted((a, b) -> b.getTransactionDate().compareTo(a.getTransactionDate()))
                .limit(5)
                .map(EntityMapper::toTransactionResponse)
                .collect(Collectors.toList());

        return DashboardResponse.builder()
                .totalIncome(totalIncome)
                .totalExpense(totalExpense)
                .totalSavings(totalSavings)
                .categoryExpenses(categoryExpenses)
                .topSpendingCategories(topCategories)
                .monthlySummary(monthlySummary)
                .recentTransactions(recentTransactions)
                .build();
    }
}
