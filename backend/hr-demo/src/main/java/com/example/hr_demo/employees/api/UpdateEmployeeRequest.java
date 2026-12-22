package com.example.hr_demo.employees.api;

import com.example.hr_demo.employees.domain.EmploymentStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record UpdateEmployeeRequest(
        @NotBlank @Size(max = 100) String firstName,
        @NotBlank @Size(max = 100) String lastName,
        @NotBlank @Email @Size(max = 255) String email,
        @NotBlank @Size(max = 120) String role,
        @NotBlank @Size(max = 120) String department,
        @NotNull EmploymentStatus status,
        @NotNull @PastOrPresent LocalDate startDate,
        Long managerId,
        @NotNull Long version
) {
}