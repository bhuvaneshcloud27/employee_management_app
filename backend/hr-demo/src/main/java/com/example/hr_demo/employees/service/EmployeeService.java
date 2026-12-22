package com.example.hr_demo.employees.service;

import com.example.hr_demo.employees.api.CreateEmployeeRequest;
import com.example.hr_demo.employees.api.EmployeeResponse;
import com.example.hr_demo.employees.api.PagedResponse;
import com.example.hr_demo.employees.api.UpdateEmployeeRequest;
import com.example.hr_demo.employees.api.UpdateEmployeeStatusRequest;
import com.example.hr_demo.employees.api.mapper.EmployeeMapper;
import com.example.hr_demo.employees.domain.Employee;
import com.example.hr_demo.employees.domain.EmployeeRepository;
import com.example.hr_demo.employees.domain.EmployeeSpecification;
import com.example.hr_demo.employees.domain.EmploymentStatus;
import com.example.hr_demo.employees.exception.DuplicateEmailException;
import com.example.hr_demo.employees.exception.EmployeeNotFoundException;
import java.util.Locale;
import java.util.Set;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class EmployeeService {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of(
            "id", "firstName", "lastName", "email", "role", "department", "status", "startDate", "createdAt"
    );

    private final EmployeeRepository repository;
    private final EmployeeMapper mapper;

    public EmployeeService(EmployeeRepository repository, EmployeeMapper mapper) {
        this.repository = repository;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public PagedResponse<EmployeeResponse> list(
            String search,
            String department,
            EmploymentStatus status,
            int page,
            int size,
            String sortBy,
            Sort.Direction direction) {
        Pageable pageable = buildPageable(page, size, sortBy, direction);
        var spec = EmployeeSpecification.withFilters(search, department, status);
        Page<EmployeeResponse> mapped = repository.findAll(spec, pageable).map(mapper::toResponse);
        return PagedResponse.from(mapped);
    }

    @Transactional(readOnly = true)
    public EmployeeResponse getById(Long id) {
        return mapper.toResponse(findEmployeeOrThrow(id));
    }

    @Transactional
    public EmployeeResponse create(CreateEmployeeRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);
        if (repository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new DuplicateEmailException(normalizedEmail);
        }

        Employee saved = repository.save(mapper.toEntity(request));
        return mapper.toResponse(saved);
    }

    @Transactional
    public EmployeeResponse update(Long id, UpdateEmployeeRequest request) {
        Employee employee = findEmployeeOrThrow(id);
        verifyVersion(employee, request.version());

        String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);
        if (!employee.getEmail().equalsIgnoreCase(normalizedEmail)
                && repository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new DuplicateEmailException(normalizedEmail);
        }

        mapper.updateEntity(employee, request);
        Employee saved = repository.saveAndFlush(employee);
        return mapper.toResponse(saved);
    }

    @Transactional
    public EmployeeResponse updateStatus(Long id, UpdateEmployeeStatusRequest request) {
        Employee employee = findEmployeeOrThrow(id);
        verifyVersion(employee, request.version());

        employee.setStatus(request.status());
        Employee saved = repository.saveAndFlush(employee);
        return mapper.toResponse(saved);
    }

    @Transactional
    public void delete(Long id) {
        Employee employee = findEmployeeOrThrow(id);
        employee.setStatus(EmploymentStatus.TERMINATED);
        repository.save(employee);
    }

    private Employee findEmployeeOrThrow(Long id) {
        return repository.findById(id).orElseThrow(() -> new EmployeeNotFoundException(id));
    }

    private void verifyVersion(Employee employee, Long expectedVersion) {
        if (!employee.getVersion().equals(expectedVersion)) {
            throw new ObjectOptimisticLockingFailureException(Employee.class, employee.getId());
        }
    }

    private Pageable buildPageable(int page, int size, String sortBy, Sort.Direction direction) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        String safeSort = ALLOWED_SORT_FIELDS.contains(sortBy) ? sortBy : "lastName";
        Sort.Direction safeDirection = direction == null ? Sort.Direction.ASC : direction;
        return PageRequest.of(safePage, safeSize, Sort.by(safeDirection, safeSort));
    }
}