package br.com.sysmap.api.service;

import br.com.sysmap.api.dto.request.UpdateUserRequest;
import br.com.sysmap.api.dto.response.PreferencesResponse;
import br.com.sysmap.api.dto.response.UserResponse;
import br.com.sysmap.api.entity.ActivityType;
import br.com.sysmap.api.entity.Preferences;
import br.com.sysmap.api.entity.User;
import br.com.sysmap.api.exception.BusinessException;
import br.com.sysmap.api.exception.ConflictException;
import br.com.sysmap.api.exception.ForbiddenException;
import br.com.sysmap.api.exception.NotFoundException;
import br.com.sysmap.api.mapper.UserMapper;
import br.com.sysmap.api.repository.ActivityTypeRepository;
import br.com.sysmap.api.repository.PreferencesRepository;
import br.com.sysmap.api.repository.UserRepository;
import java.time.LocalDateTime;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class UserService {

    public static final int XP_PER_LEVEL = 500;

    private final UserRepository userRepository;
    private final ActivityTypeRepository activityTypeRepository;
    private final PreferencesRepository preferencesRepository;
    private final PasswordEncoder passwordEncoder;
    private final StorageService storageService;
    private final AchievementService achievementService;
    private final UserMapper userMapper;

    @Transactional(readOnly = true)
    public User getActiveUserByEmail(String email) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new NotFoundException("Usuário não encontrado."));
        if (user.getDeletedAt() != null) {
            throw new ForbiddenException("Esta conta foi desativada e não pode ser utilizada.");
        }
        return user;
    }

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(String email) {
        return userMapper.toResponse(getActiveUserByEmail(email));
    }

    @Transactional(readOnly = true)
    public List<PreferencesResponse> getPreferences(String email) {
        User user = getActiveUserByEmail(email);
        return preferencesRepository.findByUserId(user.getId()).stream()
            .map(Preferences::getType)
            .map(type -> new PreferencesResponse(type.getId(), type.getName(), type.getDescription()))
            .toList();
    }

    @Transactional
    public void definePreferences(String email, List<UUID> typeIds) {
        User user = getActiveUserByEmail(email);
        Set<UUID> uniqueIds = new LinkedHashSet<>(typeIds == null ? List.of() : typeIds);
        List<ActivityType> types = activityTypeRepository.findAllById(uniqueIds);
        if (uniqueIds.isEmpty() || types.size() != uniqueIds.size()) {
            throw new BusinessException("Um ou mais IDs informados são inválidos.");
        }

        preferencesRepository.deleteByUserId(user.getId());
        List<Preferences> preferences = types.stream()
            .map(type -> Preferences.builder().user(user).type(type).build())
            .toList();
        preferencesRepository.saveAll(preferences);
    }

    @Transactional
    public String updateAvatar(String email, MultipartFile avatar) {
        User user = getActiveUserByEmail(email);
        boolean firstUpload = "default-avatar.png".equals(user.getAvatar());
        String avatarUrl = storageService.uploadFile(avatar, "user-avatars");
        user.setAvatar(avatarUrl);
        userRepository.save(user);

        if (firstUpload) {
            achievementService.checkAndGrant(user, "FIRST_AVATAR_CHANGE");
        }
        return avatarUrl;
    }

    @Transactional
    public UserResponse updateUser(String email, UpdateUserRequest request) {
        User user = getActiveUserByEmail(email);

        if (request.name() != null && !request.name().isBlank()) {
            user.setName(request.name());
        }

        if (request.email() != null && !request.email().isBlank() && !request.email().equals(user.getEmail())) {
            if (userRepository.existsByEmailAndIdNot(request.email(), user.getId())) {
                throw new ConflictException("O e-mail ou CPF informado já pertence a outro usuário.");
            }
            user.setEmail(request.email());
        }

        if (request.password() != null && !request.password().isBlank()) {
            user.setPassword(passwordEncoder.encode(request.password()));
        }

        return userMapper.toResponse(userRepository.save(user));
    }

    @Transactional
    public void deactivate(String email) {
        User user = getActiveUserByEmail(email);
        user.setDeletedAt(LocalDateTime.now());
        userRepository.save(user);
    }

    @Transactional
    public void checkAndLevelUp(User user) {
        int newLevel = (user.getXp() / XP_PER_LEVEL) + 1;
        if (newLevel > user.getLevel()) {
            user.setLevel(newLevel);
            achievementService.checkAndGrant(user, "FIRST_LEVEL_UP");
        }
        userRepository.save(user);
    }
}

