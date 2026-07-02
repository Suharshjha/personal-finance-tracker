package com.finance.tracker.controller;

import com.finance.tracker.dto.ApiResponse;
import com.finance.tracker.dto.ReportResponse;
import com.finance.tracker.service.ReportService;
import com.finance.tracker.util.SecurityUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reports")
@Tag(name = "Financial Reports", description = "Endpoints for generating summaries and exporting reports as CSV or PDF")
@SecurityRequirement(name = "bearerAuth")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping
    @Operation(summary = "Generate a financial report with optional filters")
    public ResponseEntity<ApiResponse<ReportResponse>> generateReport(
            @RequestParam(defaultValue = "Monthly") String reportType,
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Long categoryId) {

        Long userId = SecurityUtils.getCurrentUserId();
        ReportResponse response = reportService.generateReport(userId, reportType, month, year, categoryId);
        return ResponseEntity.ok(ApiResponse.success("Report generated successfully", response));
    }

    @GetMapping("/export/csv")
    @Operation(summary = "Export a financial report as a CSV file attachment")
    public ResponseEntity<byte[]> exportCsv(
            @RequestParam(defaultValue = "Monthly") String reportType,
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Long categoryId) {

        Long userId = SecurityUtils.getCurrentUserId();
        ReportResponse response = reportService.generateReport(userId, reportType, month, year, categoryId);
        byte[] csvData = reportService.exportCsv(response);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"report.csv\"")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(csvData);
    }

    @GetMapping("/export/pdf")
    @Operation(summary = "Export a financial report as a PDF document")
    public ResponseEntity<byte[]> exportPdf(
            @RequestParam(defaultValue = "Monthly") String reportType,
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Long categoryId) {

        Long userId = SecurityUtils.getCurrentUserId();
        ReportResponse response = reportService.generateReport(userId, reportType, month, year, categoryId);
        byte[] pdfData = reportService.exportPdf(response);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"report.pdf\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdfData);
    }
}
