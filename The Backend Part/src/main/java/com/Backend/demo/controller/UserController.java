package com.Backend.demo.controller;



import com.Backend.demo.model.AuthenticationResponse;
import com.Backend.demo.model.OtpVerificationRequest;
import com.Backend.demo.model.UpdateUserRequest;
import com.Backend.demo.model.User;
import com.Backend.demo.repository.UserRepository;
import com.Backend.demo.service.TwilioService;
import com.Backend.demo.service.UserService;
import com.Backend.demo.utilities.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
//
//import org.springframework.security.core.context.SecurityContextHolder;
//import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:5174")
public class UserController {

    @Autowired
    private UserService userService;
    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TwilioService twilioService;

    @PostMapping("/register")
    public User registerUser(@RequestBody User user) {
        return userService.registerUser(user);
    }

    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@RequestBody User user) {
        try {
            AuthenticationResponse authenticatedUser = userService.loginUser(user.getEmail(), user.getPassword());

            System.out.println(authenticatedUser.getUser().getId());


            return ResponseEntity.ok(authenticatedUser);

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(e.getMessage());
        }
    }





    @PostMapping("/login/verify-otp")
    public ResponseEntity<?> verifyOtpAndLogin(@RequestBody OtpVerificationRequest request) {
        String phone = request.getPhone();
        String otp = request.getOtp();

        if (phone == null || phone.isEmpty() || otp == null || otp.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Phone and OTP must be provided");
        }

        try {
            String status = twilioService.verifyOtp(phone, otp);
            if (!"approved".equalsIgnoreCase(status)) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid or expired OTP");
            }

            Optional<User> userOptional = userRepository.findByPhone(phone);
            if (userOptional.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User not found");
            }

            User user = userOptional.get();
            String token = jwtUtil.generateToken(user.getEmail());

            Map<String, String> response = new HashMap<>();
            response.put("token", token);
            response.put("email", user.getEmail());
            response.put("name", user.getName());
            response.put("lastname", user.getLastName());

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error verifying OTP: " + e.getMessage());
        }
    }


//    @PostMapping("/logout")
//    public ResponseEntity<?> logout(@RequestHeader("Authorization") String token) {
//        if (token != null && token.startsWith("Bearer ")) {
//            token = token.substring(7);
//
//        }
//        return ResponseEntity.ok("Logged out");
//    }
//@PostMapping("/logout")
//public ResponseEntity<String> logout(@RequestHeader("Authorization") String authorizationHeader) {
//    userService.logout(authorizationHeader);
//    return ResponseEntity.ok("Logged out");
//}
@PostMapping("/logout")
public ResponseEntity<Map<String, String>> logout(@RequestHeader("Authorization") String authorizationHeader) {
    if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
        return ResponseEntity.badRequest().body(Map.of("message", "Invalid Authorization header"));
    }

    userService.logout(authorizationHeader);
    return ResponseEntity.ok(Map.of("message", "Logged out successfully"));
}

    @GetMapping("/profile")
    public ResponseEntity<?> getUserProfile(@RequestHeader("Authorization") String token) {
        if (token != null && token.startsWith("Bearer ")) {
            token = token.substring(7);
            String email = jwtUtil.extractEmail(token);
            Optional<User> user = userService.getUserByEmail(email);
            if (user.isPresent() && jwtUtil.validateToken(token, email)) {
                return ResponseEntity.ok(user.get());
            }
        }
        return ResponseEntity.status(401).body("Unauthorized");
    }

//    @GetMapping("/profile")
//    public ResponseEntity<?> getUserProfile() {
//        var auth = SecurityContextHolder.getContext().getAuthentication();
//
//        if (auth != null && auth.isAuthenticated() && auth.getPrincipal() instanceof UserDetails) {
//            UserDetails userDetails = (UserDetails) auth.getPrincipal();
//            Optional<User> user = userService.getUserByEmail(userDetails.getUsername());
//            if (user.isPresent()) {
//                return ResponseEntity.ok(user.get());
//            } else {
//                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User not found");
//            }
//        }
//        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
//    }





    // double authentification
    @GetMapping("/log/confirm")
    public ResponseEntity<Void> confirmEmail(@RequestBody User user) {
        User userBeforeConfirmation = userRepository.findByEmail(user.getEmail());

        if (userBeforeConfirmation == null || userBeforeConfirmation.getTokenExpiryDate().isBefore(LocalDateTime.now())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }

        return ResponseEntity.status(HttpStatus.FOUND)
                .header("Location", "http://localhost:5173/verify-phone")
                .build();
    }


    @PutMapping("/update")
    public ResponseEntity<Map<String, String>> updateUser(@RequestHeader("Authorization") String token,
                                                          @RequestBody UpdateUserRequest updateRequest) {
        // Strip the "Bearer " prefix from the token if it's present
        if (token.startsWith("Bearer ")) {
            token = token.substring(7);
        }

        String result = userService.updateUser(token, updateRequest.getNewName(), updateRequest.getNewEmail(), updateRequest.getNewPassword(), updateRequest.getNewPhone());

        Map<String, String> response = new HashMap<>();
        response.put("message", result);

        return ResponseEntity.ok(response);
    }
    @PutMapping("/password/reset")
    public ResponseEntity<Map<String, String>> resetPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String newPassword = request.get("newPassword");

        if (email == null || newPassword == null || newPassword.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email and new password are required."));
        }

        String result = userService.forgotPassword(email, newPassword);

        return ResponseEntity.ok(Map.of("message", result));
    }

}

