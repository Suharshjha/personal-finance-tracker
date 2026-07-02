package com.finance.tracker.service;

import jakarta.mail.internet.MimeMessage;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;

@Service
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendSimpleEmail(String to, String subject, String textContent) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom("finance-tracker@example.com");
            message.setTo(to);
            message.setSubject(subject);
            message.setText(textContent);
            mailSender.send(message);
            log.info("Simple email sent to {}", to);
        } catch (Exception ex) {
            log.error("Failed to send simple email to {}: {}", to, ex.getMessage());
        }
    }

    public void sendHtmlEmail(String to, String subject, String htmlContent) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom("finance-tracker@example.com");
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlContent, true);
            mailSender.send(message);
            log.info("HTML email sent to {}", to);
        } catch (Exception ex) {
            log.error("Failed to send HTML email to {}: {}", to, ex.getMessage());
        }
    }

    public void sendBudgetExceededEmail(String to, String categoryName, BigDecimal budgetAmount, BigDecimal spentAmount) {
        String subject = "🚨 BUDGET EXCEEDED ALERT: " + categoryName;
        String content = "<h3>Budget Exceeded Notification</h3>" +
                "<p>Dear User,</p>" +
                "<p>Your monthly budget for the category <strong>" + categoryName + "</strong> has been exceeded!</p>" +
                "<ul>" +
                "<li><strong>Budget Limit:</strong> " + budgetAmount + "</li>" +
                "<li><strong>Total Spent:</strong> " + spentAmount + "</li>" +
                "<li><strong>Exceeded by:</strong> " + spentAmount.subtract(budgetAmount) + "</li>" +
                "</ul>" +
                "<p>Please review your transactions in the app.</p>" +
                "<p>Regards,<br/>Personal Finance Tracker Team</p>";
        sendHtmlEmail(to, subject, content);
    }

    public void sendPasswordResetEmail(String to, String token) {
        String subject = "Password Reset Request";
        String content = "<p>Dear User,</p>" +
                "<p>We received a password reset request. Use the following token to reset your password:</p>" +
                "<h3>" + token + "</h3>" +
                "<p>This token is valid for 15 minutes.</p>" +
                "<p>If you did not request a password reset, please ignore this email.</p>";
        sendHtmlEmail(to, subject, content);
    }
}
