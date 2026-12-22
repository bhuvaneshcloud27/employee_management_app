package com.example.hr_demo.employees.api;

import com.example.hr_demo.employees.domain.Employee;
import com.example.hr_demo.employees.domain.EmploymentStatus;
import com.example.hr_demo.employees.exception.ApiExceptionHandler;
import com.example.hr_demo.employees.exception.EmployeeNotFoundException;
import com.example.hr_demo.employees.service.EmployeeService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;

import org.springframework.data.domain.Sort;
import org.springframework.http.MediaType;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import org.springframework.security.test.context.support.WithMockUser;

@WebMvcTest(EmployeeController.class)
@Import(ApiExceptionHandler.class)
@WithMockUser(roles = "HR_ADMIN")
class EmployeeControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private EmployeeService employeeService;

    private EmployeeResponse sampleResponse(Long id, Long version) {
        return new EmployeeResponse(
                id,
                "Maya",
                "Lin",
                "maya.lin@company.com",
                "Senior Engineer",
                "Engineering",
                EmploymentStatus.ACTIVE,
                LocalDate.of(2024, 3, 11),
                null,
                version,
                Instant.parse("2026-01-01T00:00:00Z"),
                Instant.parse("2026-01-01T00:00:00Z")
        );
    }

    @Test
    void list_returnsPagedEmployees() throws Exception {
        PagedResponse<EmployeeResponse> page = new PagedResponse<>(
                List.of(sampleResponse(1L, 0L)), 0, 20, 1, 1
        );
        when(employeeService.list(
                eq("maya"),
                eq("Engineering"),
                eq(EmploymentStatus.ACTIVE),
                eq(0),
                eq(20),
                eq("lastName"),
                eq(Sort.Direction.ASC)
        )).thenReturn(page);

        mockMvc.perform(get("/api/v1/employees")
                        .param("search", "maya")
                        .param("department", "Engineering")
                        .param("status", "ACTIVE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].email").value("maya.lin@company.com"))
                .andExpect(jsonPath("$.totalElements").value(1));
    }

    @Test
    void getById_whenMissing_returns404ProblemDetail() throws Exception {
        when(employeeService.getById(999L)).thenThrow(new EmployeeNotFoundException(999L));

        mockMvc.perform(get("/api/v1/employees/999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.title").value("Employee Not Found"));
    }

    @Test
    void create_withValidBody_returns201AndLocationHeader() throws Exception {
        when(employeeService.create(any())).thenReturn(sampleResponse(10L, 0L));

        String body = """
                {
                  "firstName": "Maya",
                  "lastName": "Lin",
                  "email": "maya.lin@company.com",
                  "role": "Senior Engineer",
                  "department": "Engineering",
                  "status": "ACTIVE",
                  "startDate": "2024-03-11",
                  "managerId": null
                }
                """;

        mockMvc.perform(post("/api/v1/employees")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", "http://localhost/api/v1/employees/10"))
                .andExpect(jsonPath("$.id").value(10));
    }

    @Test
    void create_withInvalidBody_returns400AndViolations() throws Exception {
        String invalidBody = """
                {
                  "firstName": "",
                  "lastName": "Lin",
                  "email": "not-an-email",
                  "role": "",
                  "department": "Engineering",
                  "status": "ACTIVE",
                  "startDate": "2024-03-11"
                }
                """;

        mockMvc.perform(post("/api/v1/employees")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidBody))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.violations.firstName").exists())
                .andExpect(jsonPath("$.violations.email").exists());
    }

    @Test
    void update_onVersionMismatch_returns409Conflict() throws Exception {
        when(employeeService.update(eq(1L), any()))
                .thenThrow(new ObjectOptimisticLockingFailureException(Employee.class, 1L));

        String body = """
                {
                  "firstName": "Maya",
                  "lastName": "Lin",
                  "email": "maya.lin@company.com",
                  "role": "Staff Engineer",
                  "department": "Engineering",
                  "status": "ACTIVE",
                  "startDate": "2024-03-11",
                  "managerId": null,
                  "version": 0
                }
                """;

        mockMvc.perform(put("/api/v1/employees/1")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.title").value("Concurrent Modification Conflict"));
    }
}