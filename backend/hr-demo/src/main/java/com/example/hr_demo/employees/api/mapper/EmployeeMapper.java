package com.example.hr_demo.employees.api.mapper;

import com.example.hr_demo.employees.api.CreateEmployeeRequest;
import com.example.hr_demo.employees.api.EmployeeResponse;
import com.example.hr_demo.employees.api.UpdateEmployeeRequest;
import com.example.hr_demo.employees.domain.Employee;
import java.util.Locale;
import org.springframework.stereotype.Component;

@Component
public class EmployeeMapper {

    public Employee toEntity(CreateEmployeeRequest request) {
        return new Employee(
                request.firstName().trim(),
                request.lastName().trim(),
                normalizeEmail(request.email()),
                request.role().trim(),
                request.department().trim(),
                request.status(),
                request.startDate(),
                request.managerId()
        );
    }

    public void updateEntity(Employee employee, UpdateEmployeeRequest request) {
        employee.setFirstName(request.firstName().trim());
        employee.setLastName(request.lastName().trim());
        employee.setEmail(normalizeEmail(request.email()));
        employee.setRole(request.role().trim());
        employee.setDepartment(request.department().trim());
        employee.setStatus(request.status());
        employee.setStartDate(request.startDate());
        employee.setManagerId(request.managerId());
    }

    public EmployeeResponse toResponse(Employee employee) {
        return new EmployeeResponse(
                employee.getId(),
                employee.getFirstName(),
                employee.getLastName(),
                employee.getEmail(),
                employee.getRole(),
                employee.getDepartment(),
                employee.getStatus(),
                employee.getStartDate(),
                employee.getManagerId(),
                employee.getVersion(),
                employee.getCreatedAt(),
                employee.getUpdatedAt()
        );
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}