package com.Backend.demo.service;

import com.Backend.demo.model.AuthenticationResponse;
import com.Backend.demo.model.User;
import com.Backend.demo.repository.UserRepository;
import com.Backend.demo.utilities.JwtUtil;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import org.springframework.beans.factory.annotation.Autowired;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.time.LocalDateTime;
import java.util.Date;
import java.util.Optional;
import java.util.UUID;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;
    @Autowired
    private EmailService emailService;

    @Value("${jwt.secret}")
    private String jwtSecret;
//private  JwtUtil jwtUtil = new JwtUtil();

    @Autowired
    private JwtUtil jwtUtil;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public Optional<User> getUserByEmail(String email) {
        return Optional.ofNullable(userRepository.findByEmail(email));
    }

    public User updateUser(String email, User updatedUser) {
        User existingUser = userRepository.findByEmail(email);

        if (existingUser == null) {
            throw new RuntimeException("User not found");
        }

        if (updatedUser.getName() != null) {
            existingUser.setName(updatedUser.getName());
        }

        if (updatedUser.getLastName() != null) {
            existingUser.setLastName(updatedUser.getLastName());
        }

        if (updatedUser.getPhone() != null) {
            existingUser.setPhone(updatedUser.getPhone());
        }

        if (updatedUser.getPassword() != null && !updatedUser.getPassword().isEmpty()) {
            String hashedPassword = passwordEncoder.encode(updatedUser.getPassword());
            existingUser.setPassword(hashedPassword);
        }

        return userRepository.save(existingUser);
    }

    public void logout(String authorizationHeader) {
        if (authorizationHeader != null && authorizationHeader.startsWith("Bearer ")) {
            String token = authorizationHeader.substring(7);
            jwtUtil.invalidateToken(token);



        }
    }




    public User registerUser(User user) {
        if (userRepository.findByEmail(user.getEmail()) != null) {
            throw new RuntimeException("User already exists with this email");
        }

        String hashedPassword = passwordEncoder.encode(user.getPassword());
        user.setPassword(hashedPassword);
        user.setPhone('+'+user.getPhone());

        User savedUser = userRepository.save(user);

        String confirmationToken = UUID.randomUUID().toString();
        savedUser.setConfirmationToken(confirmationToken);
        savedUser.setTokenExpiryDate(LocalDateTime.now().plusHours(1));

        userRepository.save(savedUser);

        emailService.sendConfirmationEmail(savedUser.getEmail(), confirmationToken);
//
//        String jwt = Jwts.builder()
//                .setSubject(savedUser.getEmail())
//                .setIssuedAt(new Date())
//                .setExpiration(new Date(System.currentTimeMillis() + 3600000))
//                .signWith(SignatureAlgorithm.HS512, jwtSecret)
//                .compact();
        String jwt = jwtUtil.generateToken(savedUser.getEmail());

        System.out.println("User registered successfully. Please confirm your email before logging in.");

        savedUser.setJwtToken(jwt);

        return savedUser;
    }



    public AuthenticationResponse loginUser(String email, String password) {
        User user = userRepository.findByEmail(email);

        if (user == null) {
            throw new RuntimeException("User not found");
        }

        if (!user.isEnabled()) {
            throw new RuntimeException("Please confirm your email first.");
        }

        if (!user.isPhoneConfirmed()) {
            throw new RuntimeException("Please verify your phone number first.");
        }

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new RuntimeException("Invalid password");
        }

        String token = jwtUtil.generateToken(user.getEmail());
System.out.println(user.getId());
        return new AuthenticationResponse(token, user);
    }

    public String updateUser(String token,String newName, String newEmail, String newPassword, String newPhone) {
        String email = jwtUtil.extractEmail(token);
        User user = userRepository.findByEmail(email);

        if (email == null) {
            return "Invalid or expired token.";
        }

        if (!jwtUtil.validateToken(token, email)) {
            return "Token validation failed.";
        }
        if (user == null) {
            return "User not found.";
        }

        user.setPendingEmail(newEmail);
        user.setPendingName(newName);

        if (!newPassword.isEmpty()) {
            BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
            user.setPendingPassword(passwordEncoder.encode(newPassword));
        }

       user.setPendingPhone(newPhone);
user.setConfirmed(false);

  userRepository.save(user);

//        userRepository.save(user);
        emailService.sendUpdatedConfirmationEmail(newEmail, user.getId());
//

//    userRepository.save(user);
//
    return "User update request was sent. Please confirm your email before logging in.";




    }

    public String forgotPassword (String email, String newPassword) {
       User user = userRepository.findByEmail(email);


        if (user == null) {
            return "User not found.";
        }

        user.setPassword(newPassword);
        // Hash the password before saving it
        if (!newPassword.isEmpty()) {
            BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
            user.setPassword(passwordEncoder.encode(newPassword));
        }
        user.setConfirmed(false);
        user.setEnabled(false);
        userRepository.save(user);
        emailService.sendUpdatedConfirmationEmail(email, user.getId());

        return "User password updated successfully. Please confirm your email before logging in.";
    }

}

