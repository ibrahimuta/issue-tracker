package com.issuetracker.service;

import com.issuetracker.dto.AuthResponse;
import com.issuetracker.dto.LoginRequest;
import com.issuetracker.dto.SignupRequest;
import com.issuetracker.model.User;
import com.issuetracker.repository.UserRepository;
import com.issuetracker.security.JwtTokenProvider;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private JwtTokenProvider tokenProvider;

    @InjectMocks
    private AuthService authService;

    @Test
    void signup_createsUserAndReturnsToken() {
        SignupRequest request = new SignupRequest("test@example.com", "password123", "Test User");

        when(userRepository.existsByEmail("test@example.com")).thenReturn(false);
        when(passwordEncoder.encode("password123")).thenReturn("encoded");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User user = inv.getArgument(0);
            user.setId(1L);
            return user;
        });
        when(tokenProvider.generateToken(1L, "test@example.com")).thenReturn("jwt-token");

        AuthResponse response = authService.signup(request);

        assertEquals("jwt-token", response.token());
        assertEquals("test@example.com", response.user().email());
        assertEquals("Test User", response.user().displayName());
    }

    @Test
    void signup_throwsWhenEmailExists() {
        SignupRequest request = new SignupRequest("existing@example.com", "password123", "User");

        when(userRepository.existsByEmail("existing@example.com")).thenReturn(true);

        assertThrows(IllegalArgumentException.class, () -> authService.signup(request));
    }

    @Test
    void login_returnsTokenForValidCredentials() {
        LoginRequest request = new LoginRequest("test@example.com", "password123");

        User user = new User("test@example.com", "encoded", "Test User");
        user.setId(1L);

        when(userRepository.findByEmail("test@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("password123", "encoded")).thenReturn(true);
        when(tokenProvider.generateToken(1L, "test@example.com")).thenReturn("jwt-token");

        AuthResponse response = authService.login(request);

        assertEquals("jwt-token", response.token());
    }

    @Test
    void login_throwsForInvalidPassword() {
        LoginRequest request = new LoginRequest("test@example.com", "wrong");

        User user = new User("test@example.com", "encoded", "Test User");
        when(userRepository.findByEmail("test@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrong", "encoded")).thenReturn(false);

        assertThrows(IllegalArgumentException.class, () -> authService.login(request));
    }

    @Test
    void login_throwsForNonexistentUser() {
        LoginRequest request = new LoginRequest("unknown@example.com", "password");

        when(userRepository.findByEmail("unknown@example.com")).thenReturn(Optional.empty());

        assertThrows(IllegalArgumentException.class, () -> authService.login(request));
    }

    @Test
    void signup_normalizesEmailCaseAndWhitespace() {
        SignupRequest request = new SignupRequest("  Marwa@Gmail.COM ", "password123", "Marwa");

        when(userRepository.existsByEmail("marwa@gmail.com")).thenReturn(false);
        when(passwordEncoder.encode("password123")).thenReturn("encoded");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User user = inv.getArgument(0);
            user.setId(1L);
            return user;
        });
        when(tokenProvider.generateToken(1L, "marwa@gmail.com")).thenReturn("jwt-token");

        AuthResponse response = authService.signup(request);

        assertEquals("marwa@gmail.com", response.user().email());
        verify(userRepository).existsByEmail("marwa@gmail.com");
    }

    @Test
    void login_normalizesEmailCaseAndWhitespace() {
        LoginRequest request = new LoginRequest("  Marwa@Gmail.COM ", "password123");

        User user = new User("marwa@gmail.com", "encoded", "Marwa");
        user.setId(1L);

        when(userRepository.findByEmail("marwa@gmail.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("password123", "encoded")).thenReturn(true);
        when(tokenProvider.generateToken(1L, "marwa@gmail.com")).thenReturn("jwt-token");

        AuthResponse response = authService.login(request);

        assertEquals("jwt-token", response.token());
        verify(userRepository).findByEmail("marwa@gmail.com");
    }
}
