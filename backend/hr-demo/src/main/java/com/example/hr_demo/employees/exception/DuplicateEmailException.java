package com.example.hr_demo.employees.exception;

public class DuplicateEmailException extends RuntimeException {

    public DuplicateEmailException(String email) {
        super("An employee with email already exists: " + email);
    }
}