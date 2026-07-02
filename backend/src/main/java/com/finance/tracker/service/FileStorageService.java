package com.finance.tracker.service;

import com.finance.tracker.exception.BadRequestException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Service
@Slf4j
public class FileStorageService {

    private final Path fileStorageLocation;

    public FileStorageService(@Value("${app.upload.dir:uploads}") String uploadDir) {
        this.fileStorageLocation = Paths.get(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.fileStorageLocation);
        } catch (Exception ex) {
            throw new RuntimeException("Could not create the directory where the uploaded files will be stored.", ex);
        }
    }

    public String storeFile(MultipartFile file) {
        if (file.isEmpty()) {
            throw new BadRequestException("Failed to store empty file.");
        }

        // Validate MIME type
        String contentType = file.getContentType();
        if (contentType == null || (!contentType.startsWith("image/") && !contentType.equals("application/pdf"))) {
            throw new BadRequestException("Only Image and PDF files are allowed.");
        }

        // Validate file extension
        String originalFileName = file.getOriginalFilename();
        if (originalFileName == null) {
            throw new BadRequestException("Invalid file name.");
        }
        String cleanFileName = originalFileName.toLowerCase();
        if (!cleanFileName.endsWith(".pdf") && !cleanFileName.endsWith(".png") &&
            !cleanFileName.endsWith(".jpg") && !cleanFileName.endsWith(".jpeg") &&
            !cleanFileName.endsWith(".gif")) {
            throw new BadRequestException("File extension must be PDF or Image (jpg, jpeg, png, gif).");
        }

        try {
            // Generate a unique filename to prevent overwrite
            String fileName = UUID.randomUUID().toString() + "_" + originalFileName;
            Path targetLocation = this.fileStorageLocation.resolve(fileName);
            Files.copy(file.getInputStream(), targetLocation);
            
            log.info("File stored successfully at: {}", targetLocation);
            return "/uploads/" + fileName; // Return context-path friendly URL pattern
        } catch (IOException ex) {
            throw new BadRequestException("Could not store file. Please try again!");
        }
    }
}
