package com.Backend.demo.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.Map;

@Service
public class EmailVerificationService {

    @Value("${email.api.key}")
    private String apiKey;

    public boolean isEmailValid(String email) {
        String url = UriComponentsBuilder.fromHttpUrl("https://apilayer.net/api/check")
                .queryParam("access_key", apiKey)
                .queryParam("email", email)
                .queryParam("smtp", "1")
                .queryParam("format", "1")
                .toUriString();

        RestTemplate restTemplate = new RestTemplate();
        Map<String, Object> response = restTemplate.getForObject(url, Map.class);

        if (response == null) return false;

        Boolean smtpCheck = (Boolean) response.get("smtp_check");
        Boolean formatValid = (Boolean) response.get("format_valid");

        return Boolean.TRUE.equals(smtpCheck) && Boolean.TRUE.equals(formatValid);
    }
}
