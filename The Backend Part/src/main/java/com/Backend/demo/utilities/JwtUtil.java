package com.Backend.demo.utilities;

import com.Backend.demo.model.User;
import com.Backend.demo.repository.UserRepository;
import io.jsonwebtoken.*;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import io.jsonwebtoken.security.Keys;

import java.security.Key;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class JwtUtil {

    private Key secretKey;

    @Value("${jwt.secret}")
    private String secret;


    @Autowired
    private UserRepository userRepository;

    @PostConstruct
    public void init() {
        System.out.println("[JwtUtil] Loaded secret: " + secret);
        byte[] keyBytes = Base64.getDecoder().decode(secret);
        this.secretKey = Keys.hmacShaKeyFor(keyBytes);
        System.out.println("[JwtUtil] Secret key initialized: " + (secretKey != null));
    }

    // Generate JWT Token
    public String generateToken(String email) {
        if (secretKey == null) {
            throw new IllegalStateException("Secret key not initialized!");
        }
        Map<String, Object> claims = new HashMap<>();
        return Jwts.builder()
                .setClaims(claims)
                .setSubject(email)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + 1000 * 60 * 60 * 10)) // 10 hours
                .signWith(secretKey)
                .compact();
    }

    // Extract Email from Token
    public String extractEmail(String token) {
        try {
            return Jwts.parserBuilder()
                    .setSigningKey(secretKey)
                    .build()
                    .parseClaimsJws(token)
                    .getBody()
                    .getSubject();
        } catch (JwtException e) {
            System.out.println("[JwtUtil] Token parsing failed: " + e.getMessage());
            return null;
        }
    }

    // Validate Token
    public boolean validateToken(String token, String email) {
        if (token == null || email == null) return false;
        String extractedEmail = extractEmail(token);
        return extractedEmail != null && extractedEmail.equals(email) && !isTokenExpired(token);
    }



    private boolean isTokenExpired(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(secretKey)
                .build()
                .parseClaimsJws(token)
                .getBody()
                .getExpiration()
                .before(new Date());
    }






    private final Map<String, Long> invalidatedTokens = new ConcurrentHashMap<>();


    public void invalidateToken(String token) {
        Date expiryDate = Jwts.parserBuilder()
                .setSigningKey(secretKey)
                .build()
                .parseClaimsJws(token)
                .getBody()
                .getExpiration();

        if (expiryDate != null) {
            invalidatedTokens.put(token, expiryDate.getTime());

//            User user = userRepository.findByEmail(extractEmail(token));
//            user.setPhoneConfirmed(false);
//            userRepository.save(user);
        }
    }

    // Check if token is invalidated
    public boolean isTokenInvalidated(String token) {
        cleanExpiredTokens();

        return invalidatedTokens.containsKey(token);
    }

    private void cleanExpiredTokens() {
        long now = System.currentTimeMillis();
        invalidatedTokens.entrySet().removeIf(entry -> entry.getValue() < now);
    }
}
