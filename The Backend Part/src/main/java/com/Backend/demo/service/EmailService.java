package com.Backend.demo.service;

import com.Backend.demo.model.User;
import org.bson.types.ObjectId;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;


import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.mail.javamail.MimeMessageHelper;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@Service
public class EmailService {

    private final JavaMailSender javaMailSender;

    @Value("${spring.mail.username}")
    private String senderEmail;

    public EmailService(JavaMailSender javaMailSender) {
        this.javaMailSender = javaMailSender;
    }

//    public void sendConfirmationEmail(String recipientEmail, String token) {
//        String subject = "Email Confirmation";
//        String confirmationLink = "http://localhost:8080/auth/confirm?token=" + token;
//
//
//        SimpleMailMessage message = new SimpleMailMessage();
//        message.setFrom(senderEmail);
//        message.setTo(recipientEmail);
//        message.setSubject(subject);
//        message.setText("Please click the following link to confirm your email address: " + confirmationLink);
//
//
//        javaMailSender.send(message);
//    }


    public void sendConfirmationEmail(String recipientEmail, String token) {
        String subject = "Activation de votre compte Zeus Stack";
        String confirmationLink = "http://localhost:8080/auth/confirm?token=" + token;

        String htmlContent = """
        <div style="font-family: Arial, sans-serif; background-color: #ffffff; padding: 40px;">
            <div style="max-width: 600px; margin: auto; background-color: #ffffff; padding: 40px; border-radius: 10px;">
                <h1 style="text-align: center; font-size: 32px; color: #000000; margin-bottom: 30px;">Zeus Stack</h1>
                <p style="font-size: 18px; font-weight: bold; color: #000000;">Bonjour !</p>
                <p style="font-size: 16px; color: #333333; line-height: 1.6;">
                    Merci de suivre les étapes nécessaires pour activer votre compte Zeus Stack.<br><br>
                    Veuillez cliquer sur le bouton ci-dessous pour finaliser l'activation de votre compte :
                </p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="%s" style="background-color: #007bff; color: #ffffff; text-decoration: none; padding: 12px 25px; font-size: 16px; border-radius: 6px;">
                        Activer mon compte
                    </a>
                </div>
                <p style="font-size: 16px; color: #333333;">
                    Merci,<br>
                    L’équipe Zeus Stack
                </p>
            </div>
        </div>
    """.formatted(confirmationLink);

        try {
            MimeMessage message = javaMailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(senderEmail);
            helper.setTo(recipientEmail);
            helper.setSubject(subject);
            helper.setText(htmlContent, true);

            javaMailSender.send(message);
        } catch (MessagingException e) {
            e.printStackTrace();
        }
    }



    public void sendUpdatedConfirmationEmail(String recipientEmail, ObjectId id) {
        String subject = "Email Confirmation";
        String confirmationLink = "http://localhost:8080/auth/update/confirm?id=" + id.toHexString();


        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(senderEmail);
        message.setTo(recipientEmail);
        message.setSubject(subject);
        message.setText("Please click the following link to confirm your email address: " + confirmationLink);


        javaMailSender.send(message);
    }
}
