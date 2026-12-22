package com.example.hr_demo.Controllers;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.Map;

@RestController
@RequestMapping("/api/test")
public class TestController {

    @GetMapping
    public Map<String, String> testEndpoint() {
        return Map.of(
                "status", "success",
                "message", "Spring Boot API is working!"
        );
    }
}
