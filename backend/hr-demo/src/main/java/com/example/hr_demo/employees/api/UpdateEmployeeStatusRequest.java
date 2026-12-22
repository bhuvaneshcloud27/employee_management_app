package com.example.hr_demo.employees.api;

import com.example.hr_demo.employees.domain.EmploymentStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateEmployeeStatusRequest(
        @NotNull EmploymentStatus status,
        @NotNull Long version
) {
}