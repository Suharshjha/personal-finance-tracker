package com.finance.tracker.scheduler;

import com.finance.tracker.dto.ReportResponse;
import com.finance.tracker.entity.User;
import com.finance.tracker.repository.UserRepository;
import com.finance.tracker.service.EmailService;
import com.finance.tracker.service.ReportService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@Component
@Slf4j
public class FinancialSummaryScheduler {

    private final UserRepository userRepository;
    private final ReportService reportService;
    private final EmailService emailService;

    public FinancialSummaryScheduler(
            UserRepository userRepository,
            ReportService reportService,
            EmailService emailService) {
        this.userRepository = userRepository;
        this.reportService = reportService;
        this.emailService = emailService;
    }

    // Cron: "0 0 9 1 * ?" means 9:00 AM on the 1st day of every month
    // For testing/easy evaluation, we can also support standard schedules or run daily. Let's make it run monthly as requested.
    @Scheduled(cron = "0 0 9 1 * ?")
    public void sendMonthlyFinancialSummary() {
        log.info("Starting monthly financial summary scheduled task...");
        
        LocalDate today = LocalDate.now();
        LocalDate lastMonthDate = today.minusMonths(1);
        int targetMonth = lastMonthDate.getMonthValue();
        int targetYear = lastMonthDate.getYear();

        List<User> users = userRepository.findAll();
        for (User user : users) {
            try {
                ReportResponse report = reportService.generateReport(user.getId(), "Monthly", targetMonth, targetYear, null);
                
                // If there are no transactions, we don't spam the user
                if (report.getTransactions().isEmpty()) {
                    continue;
                }

                // Format Email Body
                StringBuilder contentBuilder = new StringBuilder();
                contentBuilder.append("<h2>Monthly Financial Summary - ").append(lastMonthDate.getMonth().name()).append(" ").append(targetYear).append("</h2>")
                        .append("<p>Dear ").append(user.getName()).append(",</p>")
                        .append("<p>Here is your financial summary for the previous month:</p>")
                        .append("<h3>Totals:</h3>")
                        .append("<table border='1' cellpadding='5' style='border-collapse:collapse;'>")
                        .append("<tr><th>Currency</th><th>Income</th><th>Expense</th><th>Savings</th></tr>");

                Set<String> currencies = new HashSet<>();
                currencies.addAll(report.getTotalIncome().keySet());
                currencies.addAll(report.getTotalExpense().keySet());

                for (String cur : currencies) {
                    BigDecimal inc = report.getTotalIncome().getOrDefault(cur, BigDecimal.ZERO);
                    BigDecimal exp = report.getTotalExpense().getOrDefault(cur, BigDecimal.ZERO);
                    BigDecimal sav = report.getTotalSavings().getOrDefault(cur, BigDecimal.ZERO);

                    contentBuilder.append("<tr>")
                            .append("<td>").append(cur).append("</td>")
                            .append("<td>").append(inc).append("</td>")
                            .append("<td>").append(exp).append("</td>")
                            .append("<td>").append(sav).append("</td>")
                            .append("</tr>");
                }
                contentBuilder.append("</table>");

                // Top Spending Category
                if (!report.getCategoryBreakdown().isEmpty()) {
                    contentBuilder.append("<h3>Top Spending Categories:</h3><ul>");
                    report.getCategoryBreakdown().forEach((catName, curMap) -> {
                        curMap.forEach((cur, amount) -> {
                            contentBuilder.append("<li><strong>").append(catName).append("</strong>: ").append(amount).append(" ").append(cur).append("</li>");
                        });
                    });
                    contentBuilder.append("</ul>");
                }

                contentBuilder.append("<p>Log in to the app to view detailed reports.</p>")
                        .append("<p>Regards,<br/>Personal Finance Tracker Team</p>");

                String subject = "Monthly Financial Summary - " + lastMonthDate.getMonth().name() + " " + targetYear;
                emailService.sendHtmlEmail(user.getEmail(), subject, contentBuilder.toString());
                
                log.info("Sent monthly financial summary email to user: {}", user.getEmail());
            } catch (Exception ex) {
                log.error("Failed to generate monthly summary for user: {}", user.getEmail(), ex);
            }
        }
    }
}
