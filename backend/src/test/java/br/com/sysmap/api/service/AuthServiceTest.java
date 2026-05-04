package br.com.sysmap.api.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import br.com.sysmap.api.dto.request.LoginRequest;
import br.com.sysmap.api.dto.request.RegisterRequest;
import br.com.sysmap.api.dto.response.AchievementResponse;
import br.com.sysmap.api.dto.response.AuthResponse;
import br.com.sysmap.api.entity.User;
import br.com.sysmap.api.exception.ConflictException;
import br.com.sysmap.api.exception.ForbiddenException;
import br.com.sysmap.api.exception.NotFoundException;
import br.com.sysmap.api.exception.UnauthorizedException;
import br.com.sysmap.api.mapper.UserMapper;
import br.com.sysmap.api.repository.UserRepository;
import br.com.sysmap.api.security.JwtTokenProvider;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private JwtTokenProvider jwtTokenProvider;
    @Mock
    private UserMapper userMapper;
    @InjectMocks
    private AuthService authService;

    @Test
    void register_success_whenValidData() {
        RegisterRequest request = new RegisterRequest("Ada", "ada@example.com", "123", "secret");
        when(passwordEncoder.encode("secret")).thenReturn("encoded");

        authService.register(request);

        verify(userRepository).save(any(User.class));
    }

    @Test
    void register_throwsConflict_whenEmailExists() {
        RegisterRequest request = new RegisterRequest("Ada", "ada@example.com", "123", "secret");
        when(userRepository.existsByEmail(request.email())).thenReturn(true);

        ConflictException exception = assertThrows(ConflictException.class, () -> authService.register(request));

        assertEquals("O e-mail ou CPF informado já pertence a outro usuário.", exception.getMessage());
        verify(userRepository, never()).save(any());
    }

    @Test
    void register_throwsConflict_whenCpfExists() {
        RegisterRequest request = new RegisterRequest("Ada", "ada@example.com", "123", "secret");
        when(userRepository.existsByCpf(request.cpf())).thenReturn(true);

        ConflictException exception = assertThrows(ConflictException.class, () -> authService.register(request));

        assertEquals("O e-mail ou CPF informado já pertence a outro usuário.", exception.getMessage());
    }

    @Test
    void signIn_returnsToken_whenValidCredentials() {
        User user = activeUser();
        when(userRepository.findByEmail("ada@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("secret", "encoded")).thenReturn(true);
        when(jwtTokenProvider.generateToken(any())).thenReturn("token");
        when(userMapper.toAchievements(user.getAchievements())).thenReturn(List.of(new AchievementResponse("Primeiro Check-in", "FIRST_CHECKIN")));

        AuthResponse response = authService.signIn(new LoginRequest("ada@example.com", "secret"));

        assertEquals("token", response.token());
        assertEquals(user.getId(), response.id());
        assertTrue(response.achievements().stream().anyMatch(item -> item.criterion().equals("FIRST_CHECKIN")));
    }

    @Test
    void signIn_throwsNotFound_whenEmailNotFound() {
        when(userRepository.findByEmail("ada@example.com")).thenReturn(Optional.empty());

        assertThrows(NotFoundException.class, () -> authService.signIn(new LoginRequest("ada@example.com", "secret")));
    }

    @Test
    void signIn_throwsUnauthorized_whenWrongPassword() {
        User user = activeUser();
        when(userRepository.findByEmail("ada@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrong", "encoded")).thenReturn(false);

        UnauthorizedException exception = assertThrows(UnauthorizedException.class, () -> authService.signIn(new LoginRequest("ada@example.com", "wrong")));

        assertEquals("Senha incorreta.", exception.getMessage());
    }

    @Test
    void signIn_throwsForbidden_whenAccountDeactivated() {
        User user = activeUser();
        user.setDeletedAt(LocalDateTime.now());
        when(userRepository.findByEmail("ada@example.com")).thenReturn(Optional.of(user));

        assertThrows(ForbiddenException.class, () -> authService.signIn(new LoginRequest("ada@example.com", "secret")));
    }

    private User activeUser() {
        return User.builder()
            .id(UUID.randomUUID())
            .name("Ada")
            .email("ada@example.com")
            .cpf("123")
            .password("encoded")
            .avatar("default-avatar.png")
            .xp(0)
            .level(1)
            .build();
    }
}

