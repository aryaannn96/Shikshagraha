package com.shikshagraha.service;
import com.shikshagraha.dto.*;
import com.shikshagraha.entity.*;
import com.shikshagraha.repository.*;
import com.shikshagraha.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.*;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service @RequiredArgsConstructor
public class AuthenticationService {
    private final UserRepository        userRepo;
    private final PerformanceRepository perfRepo;
    private final PasswordEncoder       encoder;
    private final AuthenticationManager authManager;
    private final JwtUtils              jwtUtils;

    /** validateUser - as per class diagram AuthenticationService */
    @Transactional
    public AuthResponse register(RegisterRequest req) {
        if (userRepo.existsByUsername(req.getUsername()))
            throw new RuntimeException("Username already taken");
        if (userRepo.existsByEmail(req.getEmail()))
            throw new RuntimeException("Email already registered");

        User user = User.builder()
            .username(req.getUsername()).name(req.getName())
            .email(req.getEmail()).password(encoder.encode(req.getPassword()))
            .role(req.getRole()).build();
        userRepo.save(user);

        if (user.getRole() == User.Role.STUDENT) {
            perfRepo.save(Performance.builder().user(user).build());
        }
        return buildResponse(generateJWT(user.getUsername()), user);
    }

    /** generateJWT - as per class diagram AuthenticationService */
    public AuthResponse login(LoginRequest req) {
        var auth = authManager.authenticate(
            new UsernamePasswordAuthenticationToken(req.getUsername(), req.getPassword()));
        SecurityContextHolder.getContext().setAuthentication(auth);
        User user = userRepo.findByUsername(req.getUsername())
            .orElseThrow(() -> new RuntimeException("User not found"));
        return buildResponse(jwtUtils.generate(auth), user);
    }

    public String generateJWT(String username) {
        return jwtUtils.generate(username);
    }

    public User getCurrentUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepo.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("Current user not found"));
    }

    private AuthResponse buildResponse(String token, User user) {
        return AuthResponse.builder()
            .token(token).type("Bearer")
            .userId(user.getUserId()).username(user.getUsername())
            .name(user.getName()).email(user.getEmail())
            .role(user.getRole().name()).build();
    }
}
