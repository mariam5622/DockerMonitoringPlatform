package com.Backend.demo.controller;

import com.Backend.demo.model.OtpVerificationRequest;
import com.Backend.demo.model.User;
import com.Backend.demo.repository.UserRepository;
import com.Backend.demo.service.TwilioService;
import com.twilio.exception.ApiException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/docker/twilio")
public class TwilioController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TwilioService twilioService;

    @PostMapping("/send-otp")
    public ResponseEntity<?> sendOtp(@RequestBody OtpVerificationRequest request) {
        String phoneNumber = request.getPhone();
        if (phoneNumber == null || phoneNumber.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Phone number cannot be null or empty");
        }

        try {
            Optional<User> userOptional = userRepository.findByPhone(phoneNumber);
            if (userOptional.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User not found");
            }



            String status = twilioService.sendOtp(phoneNumber);
            return ResponseEntity.ok(Map.of("status", status));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Internal Server Error: " + e.getMessage());
        }
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOtp(@RequestBody OtpVerificationRequest request) {
        String phone = request.getPhone();
        String otp = request.getOtp();

        if (phone == null || phone.isEmpty() || otp == null || otp.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Phone and OTP cannot be null or empty");
        }

        try {
            // validate otp code
            String status = twilioService.verifyOtp(phone, otp);
            if (!"approved".equalsIgnoreCase(status)) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid OTP");
            }

            // Find user by phone
            Optional<User> userOptional = userRepository.findByPhone(phone);
            if (userOptional.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User not found");
            }

            User user = userOptional.get();
            user.setPhoneConfirmed(true);
            user.setEnabled(true);
            userRepository.save(user);

            return ResponseEntity.ok("Phone verified successfully!");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        } catch (ApiException e) {
            System.err.println("Error verifying OTP: " + e.getMessage());
            System.err.println("Status Code: " + e.getStatusCode());
            System.err.println("Twilio Error Code: " + e.getCode());
            System.err.println("More Info: " + e.getMoreInfo());
            if (e.getStatusCode() == 404) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("The OTP has expired or already been used. Please request a new OTP.");
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Internal Server Error: Unable to verify OTP");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Internal Server Error: " + e.getMessage());
        }
    }
}
