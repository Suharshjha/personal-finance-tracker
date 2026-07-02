package com.finance.tracker.dto;

import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserResponse {
    private Long id;
    private String name;
    private String email;
    private String provider;
    private String role;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
