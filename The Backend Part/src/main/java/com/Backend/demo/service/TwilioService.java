package com.Backend.demo.service;

import com.Backend.demo.utilities.TwilioConfig;
import com.twilio.rest.verify.v2.service.Verification;
import com.twilio.rest.verify.v2.service.VerificationCheck;
import com.twilio.exception.ApiException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class TwilioService {

    @Autowired
    private TwilioConfig twilioConfig;

    public String formatPhoneNumber(String phoneNumber) {
        if (phoneNumber == null || phoneNumber.isEmpty()) {
            throw new IllegalArgumentException("Phone number cannot be null or empty");
        }
        if (!phoneNumber.startsWith("+")) {
            return "+" + phoneNumber;
        }
        return phoneNumber;
    }

    // Send OTP
    public String sendOtp(String phoneNumber) {
        phoneNumber = formatPhoneNumber(phoneNumber);

        try {
            Verification verification = Verification.creator(
                            twilioConfig.getServiceSid(),
                            phoneNumber,
                            "sms")
                    .create();

            return verification.getStatus();
        } catch (ApiException e) {
            System.err.println("Error sending OTP: " + e.getMessage());
            throw new RuntimeException("Internal Server Error: Unable to send OTP");
        }
    }

    // Verify OTP
    public String verifyOtp(String phoneNumber, String code) {
        phoneNumber = formatPhoneNumber(phoneNumber);

        try {
            VerificationCheck verificationCheck = VerificationCheck.creator(
                            twilioConfig.getServiceSid())
                    .setTo(phoneNumber)
                    .setCode(code)
                    .create();

            return verificationCheck.getStatus();
        } catch (ApiException e) {
            System.err.println("Error verifying OTP: " + e.getMessage());
            System.err.println("Status Code: " + e.getStatusCode());
            System.err.println("Twilio Error Code: " + e.getCode());
            System.err.println("More Info: " + e.getMoreInfo());
            throw new RuntimeException("Internal Server Error: Unable to verify OTP");
        }
    }
}
