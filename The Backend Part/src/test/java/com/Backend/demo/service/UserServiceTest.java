package com.Backend.demo.service;

import com.Backend.demo.model.AuthenticationResponse;
import com.Backend.demo.model.User;
import com.Backend.demo.repository.UserRepository;
import com.Backend.demo.utilities.JwtUtil;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.lang.reflect.Field;
import java.time.LocalDateTime;
import java.util.Date;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class UserServiceTest {

    @Mock
    UserRepository userRepository;

    @Mock
    PasswordEncoder passwordEncoder;

    @Mock
    EmailService emailService;

    @InjectMocks
    UserService userService;
    @Mock
    private JwtUtil jwtUtil;
    @Test
    void testUserRegisterSuccess() throws Exception {
        Field secretField = UserService.class.getDeclaredField("jwtSecret");
        secretField.setAccessible(true);
        secretField.set(userService, "SoJHjVMZ/kmNZOWq+u2l1DxL58ec/l95UyuhwBPh7pVdz63z6KAufuPojPw1jTXw/2rRlqztqvi3XDorRJPNaQ==");


        User user = new User();
        user.setName("maryem");
        user.setLastName("rabhi");
        user.setPassword("m1M@m1M@");
        user.setEmail("maryem.rabhi02@gmail.com");
        user.setPhone("+21654882311");

        when(userRepository.findByEmail(user.getEmail())).thenReturn(null);
//        when(passwordEncoder.encode(user.getPassword())).thenReturn("hashedPassword");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));


        User registeredUser = userService.registerUser(user);
        System.out.println("Hashed password = " + registeredUser.getPassword());
        System.out.println(registeredUser);

        assertNotNull(registeredUser);
        assertNotNull(registeredUser.getConfirmationToken());
        assertNotNull(registeredUser.getJwtToken());
        verify(emailService, times(1)).sendConfirmationEmail(eq(user.getEmail()), anyString());
        verify(userRepository, times(2)).save(any(User.class));
    }



    @BeforeEach
    public void setup() {
        MockitoAnnotations.openMocks(this);
        passwordEncoder = new BCryptPasswordEncoder();
    }

    @Test
    public void testLoginUser_Success() {
        User user = new User();
        user.setEmail("mariem.rabhi@fsb.ucar.tn");
        user.setPassword(passwordEncoder.encode("m1M@m1M@"));
        user.setEnabled(true);


        when(userRepository.findByEmail("mariem.rabhi@fsb.ucar.tn")).thenReturn(user);
        when(jwtUtil.generateToken("mariem.rabhi@fsb.ucar.tn")).thenReturn("mock-token");

        AuthenticationResponse response = userService.loginUser("mariem.rabhi@fsb.ucar.tn", "m1M@m1M@");

        System.out.println("Login successful for user: " + response.getUser().getEmail());

        assertNotNull(response);
        assertEquals("mock-token", response.getToken());
        assertEquals(user.getEmail(), response.getUser().getEmail());
        assertEquals(user.getPhone(), response.getUser().getPhone());
        assertTrue(response.getUser().isEnabled());



    }


    @Test
    public void testLoginUser_UserNotFound() {
        when(userRepository.findByEmail("notfound@example.com")).thenReturn(null);

        RuntimeException ex = assertThrows(RuntimeException.class, () ->
                userService.loginUser("notfound@example.com", "password")
        );
        assertEquals("User not found", ex.getMessage());
    }

    @Test
    public void testLoginUser_InvalidPassword() {
        User user = new User();
        user.setEmail("test@example.com");
        user.setPassword(passwordEncoder.encode("password"));
        user.setEnabled(true);

        when(userRepository.findByEmail("test@example.com")).thenReturn(user);

        RuntimeException ex = assertThrows(RuntimeException.class, () ->
                userService.loginUser("test@example.com", "wrongpassword")
        );
        assertEquals("Invalid password", ex.getMessage());
    }

    @Test
    public void testUpdateUser_Success() {
        String token = "valid-token";
        String email = "test@example.com";

        User user = new User();
        user.setEmail(email);

        when(jwtUtil.extractEmail(token)).thenReturn(email);
        when(jwtUtil.validateToken(token, email)).thenReturn(true);
        when(userRepository.findByEmail(email)).thenReturn(user);

        String result = userService.updateUser(token, "New Name", "new@example.com", "newpass", "1234567890");

        verify(emailService, times(1)).sendUpdatedConfirmationEmail("new@example.com", user.getId());
        assertEquals("User update request was sent. Please confirm your email before logging in.", result);
    }

    @Test
    public void testUpdateUser_InvalidToken() {
        String token = "invalid";
        when(jwtUtil.extractEmail(token)).thenReturn(null);

        String result = userService.updateUser(token, "New", "new@x.com", "", "123");
        assertEquals("Invalid or expired token.", result);
    }

    @Test
    public void testForgotPassword_UserExists() {
        String email = "test@example.com";
        String newPassword = "newpassword";

        User user = new User();
        user.setEmail(email);

        when(userRepository.findByEmail(email)).thenReturn(user);

        String result = userService.forgotPassword(email, newPassword);

        verify(userRepository, times(1)).save(any(User.class));
        verify(emailService).sendUpdatedConfirmationEmail(email, user.getId());

        assertEquals("User password updated successfully. Please confirm your email before logging in.", result);
        assertFalse(user.isEnabled());
        assertFalse(user.isConfirmed());
    }

    @Test
    public void testForgotPassword_UserNotFound() {
        when(userRepository.findByEmail("missing@example.com")).thenReturn(null);

        String result = userService.forgotPassword("missing@example.com", "newpass");

        assertEquals("User not found.", result);
    }
}
