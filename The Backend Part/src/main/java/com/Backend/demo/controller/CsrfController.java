//package com.Backend.demo.controller;
//
//import org.springframework.security.web.csrf.CsrfToken;
//import org.springframework.web.bind.annotation.CrossOrigin;
//import org.springframework.web.bind.annotation.GetMapping;
//import org.springframework.web.bind.annotation.RestController;
//
//@RestController
//@CrossOrigin(origins = "http://localhost:5173")
//
//public class CsrfController {
//
//    @GetMapping("/csrf-token")
//    public CsrfToken csrf(CsrfToken token) {
//        return token; // Spring va injecter automatiquement le token ici
//    }
//}
//
