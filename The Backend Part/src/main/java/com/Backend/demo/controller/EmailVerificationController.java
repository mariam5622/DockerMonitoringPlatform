package com.Backend.demo.controller;

import com.Backend.demo.service.EmailVerificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
@CrossOrigin(origins = "http://localhost:5174")

@RestController
@RequestMapping("/api/email")
public class EmailVerificationController {

    @Autowired
    private EmailVerificationService emailVerificationService;

    @GetMapping("/verify")
    public ResponseEntity<?> verifyEmail(@RequestParam String email) {
        boolean isValid = emailVerificationService.isEmailValid(email);
        return ResponseEntity.ok().body(Map.of("isValid", isValid));
    }
}
