package com.finance.tracker.service;

import com.finance.tracker.dto.ReportResponse;
import com.finance.tracker.dto.TransactionResponse;
import com.finance.tracker.entity.Currency;
import com.finance.tracker.entity.Transaction;
import com.finance.tracker.entity.TransactionType;
import com.finance.tracker.mapper.EntityMapper;
import com.finance.tracker.repository.TransactionRepository;
import com.finance.tracker.repository.TransactionSpecification;
import com.lowagie.text.Document;
import com.lowagie.text.DocumentException;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ReportService {

    private final TransactionRepository transactionRepository;

    public ReportService(TransactionRepository transactionRepository) {
        this.transactionRepository = transactionRepository;
    }

    @Transactional(readOnly = true)
    public ReportResponse generateReport(Long userId, String type, Integer month, Integer year, Long categoryId) {
        Specification<Transaction> spec = TransactionSpecification.getFilterSpecification(
                userId, categoryId, null, month, year, null, null
        );

        List<Transaction> transactions = transactionRepository.findAll(spec);

        // Multi-currency aggregations
        Map<String, BigDecimal> totalIncome = new HashMap<>();
        Map<String, BigDecimal> totalExpense = new HashMap<>();
        Map<String, BigDecimal> totalSavings = new HashMap<>();

        for (Transaction t : transactions) {
            String currency = t.getCurrency().name();
            BigDecimal amount = t.getAmount();

            if (t.getType() == TransactionType.INCOME) {
                totalIncome.put(currency, totalIncome.getOrDefault(currency, BigDecimal.ZERO).add(amount));
            } else {
                totalExpense.put(currency, totalExpense.getOrDefault(currency, BigDecimal.ZERO).add(amount));
            }
        }

        Set<String> currencies = new HashSet<>();
        currencies.addAll(totalIncome.keySet());
        currencies.addAll(totalExpense.keySet());
        for (String cur : currencies) {
            BigDecimal inc = totalIncome.getOrDefault(cur, BigDecimal.ZERO);
            BigDecimal exp = totalExpense.getOrDefault(cur, BigDecimal.ZERO);
            totalSavings.put(cur, inc.subtract(exp));
        }

        // Category breakdown: Category -> Currency -> Amount
        Map<String, Map<String, BigDecimal>> categoryBreakdown = new HashMap<>();
        for (Transaction t : transactions) {
            if (t.getType() == TransactionType.EXPENSE) {
                String catName = t.getCategory().getName();
                String cur = t.getCurrency().name();
                BigDecimal amt = t.getAmount();

                categoryBreakdown.putIfAbsent(catName, new HashMap<>());
                Map<String, BigDecimal> curMap = categoryBreakdown.get(catName);
                curMap.put(cur, curMap.getOrDefault(cur, BigDecimal.ZERO).add(amt));
            }
        }

        List<TransactionResponse> responseList = transactions.stream()
                .sorted((a, b) -> b.getTransactionDate().compareTo(a.getTransactionDate()))
                .map(EntityMapper::toTransactionResponse)
                .collect(Collectors.toList());

        String filterDesc = String.format("Filters - Type: %s, Month: %s, Year: %s, Category ID: %s",
                type, month != null ? month : "ALL", year != null ? year : "ALL", categoryId != null ? categoryId : "ALL");

        return ReportResponse.builder()
                .reportType(type)
                .filterDescription(filterDesc)
                .totalIncome(totalIncome)
                .totalExpense(totalExpense)
                .totalSavings(totalSavings)
                .categoryBreakdown(categoryBreakdown)
                .transactions(responseList)
                .build();
    }

    public byte[] exportCsv(ReportResponse report) {
        StringBuilder csvBuilder = new StringBuilder();
        // Add header
        csvBuilder.append("ID,Date,Category,Type,Currency,Amount,Description\n");

        for (TransactionResponse t : report.getTransactions()) {
            csvBuilder.append(t.getId()).append(",")
                    .append(t.getTransactionDate()).append(",")
                    .append(escapeCsvField(t.getCategoryName())).append(",")
                    .append(t.getType().name()).append(",")
                    .append(t.getCurrency().name()).append(",")
                    .append(t.getAmount()).append(",")
                    .append(escapeCsvField(t.getDescription())).append("\n");
        }

        return csvBuilder.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8);
    }

    private String escapeCsvField(String field) {
        if (field == null) {
            return "";
        }
        if (field.contains(",") || field.contains("\"") || field.contains("\n")) {
            return "\"" + field.replace("\"", "\"\"") + "\"";
        }
        return field;
    }

    public byte[] exportPdf(ReportResponse report) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4);
        try {
            PdfWriter.getInstance(document, out);
            document.open();

            // Fonts
            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, Color.DARK_GRAY);
            Font sectionFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14, Color.GRAY);
            Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, Color.WHITE);
            Font bodyFont = FontFactory.getFont(FontFactory.HELVETICA, 10, Color.BLACK);

            // Title
            Paragraph title = new Paragraph("Financial Report: " + report.getReportType(), titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            title.setSpacingAfter(10);
            document.add(title);

            // Filter Details
            Paragraph details = new Paragraph(report.getFilterDescription(), bodyFont);
            details.setAlignment(Element.ALIGN_CENTER);
            details.setSpacingAfter(20);
            document.add(details);

            // Summary Table
            Paragraph summaryTitle = new Paragraph("Financial Summary", sectionFont);
            summaryTitle.setSpacingAfter(5);
            document.add(summaryTitle);

            PdfPTable summaryTable = new PdfPTable(4);
            summaryTable.setWidthPercentage(100);
            summaryTable.setSpacingAfter(20);

            // Set Headers
            PdfPCell cell;
            String[] headers = {"Currency", "Total Income", "Total Expense", "Total Savings"};
            for (String header : headers) {
                cell = new PdfPCell(new Phrase(header, headerFont));
                cell.setBackgroundColor(Color.BLUE);
                cell.setHorizontalAlignment(Element.ALIGN_CENTER);
                summaryTable.addCell(cell);
            }

            Set<String> currencies = new HashSet<>();
            currencies.addAll(report.getTotalIncome().keySet());
            currencies.addAll(report.getTotalExpense().keySet());

            for (String cur : currencies) {
                summaryTable.addCell(new Phrase(cur, bodyFont));
                summaryTable.addCell(new Phrase(report.getTotalIncome().getOrDefault(cur, BigDecimal.ZERO).toString(), bodyFont));
                summaryTable.addCell(new Phrase(report.getTotalExpense().getOrDefault(cur, BigDecimal.ZERO).toString(), bodyFont));
                summaryTable.addCell(new Phrase(report.getTotalSavings().getOrDefault(cur, BigDecimal.ZERO).toString(), bodyFont));
            }
            document.add(summaryTable);

            // Category breakdown table
            if (!report.getCategoryBreakdown().isEmpty()) {
                Paragraph catTitle = new Paragraph("Category Expenses", sectionFont);
                catTitle.setSpacingAfter(5);
                document.add(catTitle);

                PdfPTable catTable = new PdfPTable(3);
                catTable.setWidthPercentage(100);
                catTable.setSpacingAfter(20);

                String[] catHeaders = {"Category", "Currency", "Amount"};
                for (String header : catHeaders) {
                    cell = new PdfPCell(new Phrase(header, headerFont));
                    cell.setBackgroundColor(Color.BLUE);
                    cell.setHorizontalAlignment(Element.ALIGN_CENTER);
                    catTable.addCell(cell);
                }

                report.getCategoryBreakdown().forEach((cat, curMap) -> {
                    curMap.forEach((cur, amount) -> {
                        catTable.addCell(new Phrase(cat, bodyFont));
                        catTable.addCell(new Phrase(cur, bodyFont));
                        catTable.addCell(new Phrase(amount.toString(), bodyFont));
                    });
                });
                document.add(catTable);
            }

            // Transactions Table
            Paragraph transTitle = new Paragraph("Transaction Details", sectionFont);
            transTitle.setSpacingAfter(5);
            document.add(transTitle);

            PdfPTable transTable = new PdfPTable(6);
            transTable.setWidthPercentage(100);
            
            String[] transHeaders = {"Date", "Category", "Type", "Currency", "Amount", "Description"};
            for (String header : transHeaders) {
                cell = new PdfPCell(new Phrase(header, headerFont));
                cell.setBackgroundColor(Color.BLUE);
                cell.setHorizontalAlignment(Element.ALIGN_CENTER);
                transTable.addCell(cell);
            }

            for (TransactionResponse t : report.getTransactions()) {
                transTable.addCell(new Phrase(t.getTransactionDate().toString(), bodyFont));
                transTable.addCell(new Phrase(t.getCategoryName(), bodyFont));
                transTable.addCell(new Phrase(t.getType().name(), bodyFont));
                transTable.addCell(new Phrase(t.getCurrency().name(), bodyFont));
                transTable.addCell(new Phrase(t.getAmount().toString(), bodyFont));
                transTable.addCell(new Phrase(t.getDescription() != null ? t.getDescription() : "", bodyFont));
            }
            document.add(transTable);

            document.close();
        } catch (DocumentException ex) {
            ex.printStackTrace();
        }
        return out.toByteArray();
    }
}
