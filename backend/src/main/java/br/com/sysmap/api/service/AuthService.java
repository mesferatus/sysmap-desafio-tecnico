package br.com.sysmap.api.service;

import br.com.sysmap.api.dto.request.LoginRequest;
import br.com.sysmap.api.dto.request.RegisterRequest;
import br.com.sysmap.api.dto.response.AuthResponse;
import br.com.sysmap.api.entity.User;
import br.com.sysmap.api.exception.ConflictException;
import br.com.sysmap.api.exception.ForbiddenException;
import br.com.sysmap.api.exception.NotFoundException;
import br.com.sysmap.api.exception.UnauthorizedException;
import br.com.sysmap.api.mapper.UserMapper;
import br.com.sysmap.api.repository.UserRepository;
import br.com.sysmap.api.security.JwtTokenProvider;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final UserMapper userMapper;

    @Transactional
    public void register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.email()) || userRepository.existsByCpf(request.cpf())) {
            throw new ConflictException("O e-mail ou CPF informado já pertence a outro usuário.");
        }

        User user = User.builder()
            .name(request.name())
            .email(request.email())
            .cpf(request.cpf())
            .password(passwordEncoder.encode(request.password()))
            .avatar("default-avatar.png")
            .xp(0)
            .level(1)
            .build();

        userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public AuthResponse signIn(LoginRequest request) {
        User user = userRepository.findByEmail(request.email())
            .orElseThrow(() -> new NotFoundException("Usuário não encontrado."));

        if (user.getDeletedAt() != null) {
            throw new ForbiddenException("Esta conta foi desativada e não pode ser utilizada.");
        }

        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new UnauthorizedException("Senha incorreta.");
        }

        UserDetails details = new org.springframework.security.core.userdetails.User(
            user.getEmail(),
            user.getPassword(),
            List.of()
        );
        String token = jwtTokenProvider.generateToken(details);
        return new AuthResponse(
            token,
            user.getId(),
            user.getName(),
            user.getEmail(),
            user.getCpf(),
            user.getAvatar(),
            user.getXp(),
            user.getLevel(),
            userMapper.toAchievements(user.getAchievements())
        );
    }
}

