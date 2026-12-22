package com.example.hr_demo.employees.domain;

import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.stream.Stream;

import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

public final class EmployeeSpecification {

    private EmployeeSpecification() {
    }

    public static Specification<Employee> withFilters(
            String search,
            String department,
            EmploymentStatus status) {
        List<Specification<Employee>> specs = Stream.of(
                hasSearch(search),
                hasDepartment(department),
                hasStatus(status)
        ).filter(Objects::nonNull).toList();

        return specs.stream()
                .reduce(Specification::and)
                .orElse((root, query, cb) -> cb.conjunction());
    }

    private static Specification<Employee> hasSearch(String search) {
        if (!StringUtils.hasText(search)) {
            return null;
        }
        String pattern = "%" + search.trim().toLowerCase(Locale.ROOT) + "%";
        return (root, query, cb) -> cb.or(
                cb.like(cb.lower(root.get("firstName")), pattern),
                cb.like(cb.lower(root.get("lastName")), pattern),
                cb.like(cb.lower(root.get("email")), pattern),
                cb.like(cb.lower(root.get("role")), pattern)
        );
    }

    private static Specification<Employee> hasDepartment(String department) {
        if (!StringUtils.hasText(department)) {
            return null;
        }
        String normalized = department.trim().toLowerCase(Locale.ROOT);
        return (root, query, cb) -> cb.equal(cb.lower(root.get("department")), normalized);
    }

    private static Specification<Employee> hasStatus(EmploymentStatus status) {
        if (status == null) {
            return null;
        }
        return (root, query, cb) -> cb.equal(root.get("status"), status);
    }
}