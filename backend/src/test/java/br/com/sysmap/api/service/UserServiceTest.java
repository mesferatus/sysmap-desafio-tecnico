package br.com.sysmap.api.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import br.com.sysmap.api.dto.request.UpdateUserRequest;
import br.com.sysmap.api.dto.response.UserResponse;
import br.com.sysmap.api.entity.ActivityType;
import br.com.sysmap.api.entity.User;
import br.com.sysmap.api.exception.ConflictException;
import br.com.sysmap.api.mapper.UserMapper;
import br.com.sysmap.api.repository.ActivityTypeRepository;
import br.com.sysmap.api.repository.PreferencesRepository;
import br.com.sysmap.api.repository.UserRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private ActivityTypeRepository activityTypeRepository;
    @Mock
    private PreferencesRepository preferencesRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private StorageService storageService;
    @Mock
    private AchievementService achievementService;
    @Mock
    private UserMapper userMapper;
    @InjectMocks
    private UserService userService;

    @Test
    void getUser_returnsUserWithAchievements() {
        User user = user();
        UserResponse expected = new UserResponse(user.getId(), "Ada", "ada@example.com", "123", "default-avatar.png", 0, 1, List.of());
        when(userRepository.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
        when(userMapper.toResponse(user)).thenReturn(expected);

        UserResponse response = userService.getCurrentUser(user.getEmail());

        assertEquals(expected, response);
    }

    @Test
    void updateUser_updatesOnlyProvidedFields() {
        User user = user();
        when(userRepository.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
        when(passwordEncoder.encode("new")).thenReturn("encoded-new");
        when(userRepository.save(user)).thenReturn(user);
        when(userMapper.toResponse(user)).thenReturn(new UserResponse(user.getId(), "Grace", "ada@example.com", "123", "default-avatar.png", 0, 1, List.of()));

        UserResponse response = userService.updateUser(user.getEmail(), new UpdateUserRequest("Grace", null, "new"));

        assertEquals("Grace", response.name());
        assertEquals("encoded-new", user.getPassword());
    }

    @Test
    void updateUser_throwsConflict_whenEmailAlreadyTaken() {
        User user = user();
        when(userRepository.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
        when(userRepository.existsByEmailAndIdNot("other@example.com", user.getId())).thenReturn(true);

        assertThrows(ConflictException.class, () -> userService.updateUser(user.getEmail(), new UpdateUserRequest(null, "other@example.com", null)));
    }

    @Test
    void deactivate_setsDeletedAt() {
        User user = user();
        when(userRepository.findByEmail(user.getEmail())).thenReturn(Optional.of(user));

        userService.deactivate(user.getEmail());

        verify(userRepository).save(user);
        assertEquals(LocalDateTime.class, user.getDeletedAt().getClass());
    }

    @Test
    void definePreferences_replacesOldPreferences() {
        User user = user();
        ActivityType type = ActivityType.builder().id(UUID.randomUUID()).name("Tech").build();
        when(userRepository.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
        when(activityTypeRepository.findAllById(any())).thenReturn(List.of(type));

        userService.definePreferences(user.getEmail(), List.of(type.getId()));

        verify(preferencesRepository).deleteByUserId(user.getId());
        verify(preferencesRepository).saveAll(any(List.class));
    }

    @Test
    void updateAvatar_uploadsAndSavesUrl() {
        User user = user();
        user.setAvatar("old.png");
        MockMultipartFile file = new MockMultipartFile("avatar", "avatar.png", "image/png", new byte[] {1});
        when(userRepository.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
        when(storageService.uploadFile(file, "user-avatars")).thenReturn("http://avatar");

        String url = userService.updateAvatar(user.getEmail(), file);

        assertEquals("http://avatar", url);
        verify(userRepository).save(user);
    }

    @Test
    void updateAvatar_grantsAchievement_whenFirstTime() {
        User user = user();
        MockMultipartFile file = new MockMultipartFile("avatar", "avatar.png", "image/png", new byte[] {1});
        when(userRepository.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
        when(storageService.uploadFile(file, "user-avatars")).thenReturn("http://avatar");

        userService.updateAvatar(user.getEmail(), file);

        verify(achievementService).checkAndGrant(user, "FIRST_AVATAR_CHANGE");
    }

    @Test
    void checkAndLevelUp_incrementsLevel_when500XpReached() {
        User user = user();
        user.setXp(500);

        userService.checkAndLevelUp(user);

        assertEquals(2, user.getLevel());
        verify(achievementService).checkAndGrant(user, "FIRST_LEVEL_UP");
    }

    @Test
    void checkAndLevelUp_doesNotIncrement_whenBelow500() {
        User user = user();
        user.setXp(499);

        userService.checkAndLevelUp(user);

        assertEquals(1, user.getLevel());
    }

    private User user() {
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

