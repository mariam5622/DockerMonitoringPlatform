package com.Backend.demo.controller;


import com.Backend.demo.model.User;
import com.Backend.demo.repository.UserRepository;
import org.bson.types.ObjectId;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Optional;

@RestController
@RequestMapping("/auth")
public class EmailConfirmationController {


    @Autowired
    private UserRepository userRepository;

    @GetMapping("/confirm")
    public ResponseEntity<Void> confirmEmail(@RequestParam("token") String token) {
        User user = userRepository.findByConfirmationToken(token);

        if (user == null || user.getTokenExpiryDate().isBefore(LocalDateTime.now())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }

        user.setConfirmed(true);
        user.setConfirmationToken(null);
        userRepository.save(user);

        // Redirect to the frontend phone verification page
        return ResponseEntity.status(HttpStatus.FOUND)
                .header("Location", "http://localhost:5173/verify-phone")
                .build();
    }
    @GetMapping("/update/confirm")
    public ResponseEntity<Void> confirmUpdatedEmail(@RequestParam("id") ObjectId id) {
        Optional<User> optionalUser = userRepository.findById(id);

        if (optionalUser.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }

        User user = optionalUser.get();
if (user.getPendingEmail() != null) {
            user.setEmail(user.getPendingEmail());
            user.setPendingEmail(null);
        }

        if (user.getPendingName() != null) {
            user.setName(user.getPendingName());
            user.setPendingName(null);
        }

        if (user.getPendingPassword() != null) {
            user.setPassword(user.getPendingPassword());
            user.setPendingPassword(null);
        }

        if (user.getPendingPhone() != null) {
            user.setPhone(user.getPendingPhone());
            user.setPendingPhone(null);
        }
        user.setConfirmed(true);
        user.setEnabled(true);
        userRepository.save(user);

        return ResponseEntity.status(HttpStatus.FOUND)
                .header("Location", "http://localhost:5173/login")
                .build();
    }


}


