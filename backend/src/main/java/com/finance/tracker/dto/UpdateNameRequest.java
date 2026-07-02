package com.finance.tracker.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UpdateNameRequest {
    @NotBlank(message = "Name cannot be blank")
    private String name;
}
