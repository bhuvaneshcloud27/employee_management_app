package com.example.hr_demo.employees.api;


import com.example.hr_demo.employees.domain.EmploymentStatus;
import java.time.Instant;
import java.time.LocalDate;

public record EmployeeResponse(
        Long id,
        String firstName,
        String lastName,
        String email,
        String role,
        String department,
        EmploymentStatus status,
        LocalDate startDate,
        Long managerId,
        Long version,
        Instant createdAt,
        Instant updatedAt
) {
}