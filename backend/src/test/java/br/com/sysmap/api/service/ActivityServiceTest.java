package br.com.sysmap.api.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyBoolean;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import br.com.sysmap.api.dto.request.ApproveParticipantRequest;
import br.com.sysmap.api.dto.request.CheckInRequest;
import br.com.sysmap.api.dto.request.CreateActivityRequest;
import br.com.sysmap.api.dto.response.ActivityPageResponse;
import br.com.sysmap.api.dto.response.ActivityResponse;
import br.com.sysmap.api.entity.Activity;
import br.com.sysmap.api.entity.ActivityAddress;
import br.com.sysmap.api.entity.ActivityParticipant;
import br.com.sysmap.api.entity.ActivityType;
import br.com.sysmap.api.entity.Preferences;
import br.com.sysmap.api.entity.User;
import br.com.sysmap.api.exception.BusinessException;
import br.com.sysmap.api.exception.ConflictException;
import br.com.sysmap.api.exception.ForbiddenException;
import br.com.sysmap.api.mapper.ActivityMapper;
import br.com.sysmap.api.repository.ActivityParticipantRepository;
import br.com.sysmap.api.repository.ActivityRepository;
import br.com.sysmap.api.repository.ActivityTypeRepository;
import br.com.sysmap.api.repository.PreferencesRepository;
import br.com.sysmap.api.repository.UserRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.mock.web.MockMultipartFile;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class ActivityServiceTest {

    @Mock
    private ActivityRepository activityRepository;
    @Mock
    private ActivityTypeRepository activityTypeRepository;
    @Mock
    private ActivityParticipantRepository participantRepository;
    @Mock
    private PreferencesRepository preferencesRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private StorageService storageService;
    @Mock
    private AchievementService achievementService;
    @Mock
    private UserService userService;
    @Mock
    private ActivityMapper activityMapper;
    @InjectMocks
    private ActivityService activityService;

    private User user;
    private User creator;
    private ActivityType type;
    private Activity activity;

    @BeforeEach
    void setUp() {
        user = user("participant@example.com");
        creator = user("creator@example.com");
        type = ActivityType.builder().id(UUID.randomUUID()).name("Tecnologia").description("Tech").build();
        activity = activity("Workshop", creator, type, false);

        when(userService.getActiveUserByEmail(user.getEmail())).thenReturn(user);
        when(userService.getActiveUserByEmail(creator.getEmail())).thenReturn(creator);
        when(activityMapper.toResponse(any(Activity.class), anyLong(), any(), anyBoolean()))
            .thenAnswer(invocation -> response(invocation.getArgument(0, Activity.class).getTitle()));
    }

    @Test
    void createActivity_savesActivity_andGrantsAchievement_whenFirst() {
        CreateActivityRequest request = createRequest(false);
        when(activityTypeRepository.findById(type.getId())).thenReturn(Optional.of(type));
        when(activityRepository.countByCreatorId(creator.getId())).thenReturn(0L);
        when(storageService.uploadFile(request.getImage(), "activity-images")).thenReturn("http://image");
        when(activityRepository.save(any(Activity.class))).thenAnswer(invocation -> invocation.getArgument(0));

        activityService.createActivity(creator.getEmail(), request);

        verify(activityRepository).save(any(Activity.class));
        verify(achievementService).checkAndGrant(creator, "FIRST_ACTIVITY");
    }

    @Test
    void createActivity_throwsBadRequest_whenInvalidImageFormat() {
        CreateActivityRequest request = createRequest(false);
        when(activityTypeRepository.findById(type.getId())).thenReturn(Optional.of(type));
        doThrow(new BusinessException("A imagem deve ser um arquivo PNG ou JPG."))
            .when(storageService).uploadFile(request.getImage(), "activity-images");

        assertThrows(BusinessException.class, () -> activityService.createActivity(creator.getEmail(), request));
    }

    @Test
    void subscribe_createsApprovedParticipant_whenPublicActivity() {
        when(activityRepository.findById(activity.getId())).thenReturn(Optional.of(activity));
        when(participantRepository.save(any(ActivityParticipant.class))).thenAnswer(invocation -> invocation.getArgument(0));

        assertEquals("APPROVED", activityService.subscribe(user.getEmail(), activity.getId()).subscriptionStatus());
    }

    @Test
    void subscribe_createsPendingParticipant_whenPrivateActivity() {
        activity.setPrivateActivity(true);
        when(activityRepository.findById(activity.getId())).thenReturn(Optional.of(activity));
        when(participantRepository.save(any(ActivityParticipant.class))).thenAnswer(invocation -> invocation.getArgument(0));

        assertEquals("PENDING", activityService.subscribe(user.getEmail(), activity.getId()).subscriptionStatus());
    }

    @Test
    void subscribe_throwsConflict_whenAlreadySubscribed() {
        when(activityRepository.findById(activity.getId())).thenReturn(Optional.of(activity));
        when(participantRepository.existsByActivityIdAndUserId(activity.getId(), user.getId())).thenReturn(true);

        assertThrows(ConflictException.class, () -> activityService.subscribe(user.getEmail(), activity.getId()));
    }

    @Test
    void subscribe_throwsForbidden_whenCreatorSubscribes() {
        when(activityRepository.findById(activity.getId())).thenReturn(Optional.of(activity));

        assertThrows(ForbiddenException.class, () -> activityService.subscribe(creator.getEmail(), activity.getId()));
    }

    @Test
    void subscribe_throwsForbidden_whenActivityCompleted() {
        activity.setCompletedAt(LocalDateTime.now());
        when(activityRepository.findById(activity.getId())).thenReturn(Optional.of(activity));

        assertThrows(ForbiddenException.class, () -> activityService.subscribe(user.getEmail(), activity.getId()));
    }

    @Test
    void checkIn_confirmsPresence_andGrantsXpToBoth() {
        ActivityParticipant participant = approvedParticipant();
        when(activityRepository.findById(activity.getId())).thenReturn(Optional.of(activity));
        when(participantRepository.findByActivityIdAndUserId(activity.getId(), user.getId())).thenReturn(Optional.of(participant));

        activityService.checkIn(user.getEmail(), activity.getId(), new CheckInRequest("ABC123"));

        assertEquals(50, user.getXp());
        assertEquals(30, creator.getXp());
        verify(participantRepository).save(participant);
    }

    @Test
    void checkIn_throwsForbidden_whenNotApprovedParticipant() {
        ActivityParticipant participant = approvedParticipant();
        participant.setApproved(false);
        when(activityRepository.findById(activity.getId())).thenReturn(Optional.of(activity));
        when(participantRepository.findByActivityIdAndUserId(activity.getId(), user.getId())).thenReturn(Optional.of(participant));

        assertThrows(ForbiddenException.class, () -> activityService.checkIn(user.getEmail(), activity.getId(), new CheckInRequest("ABC123")));
    }

    @Test
    void checkIn_throwsBadRequest_whenWrongCode() {
        when(activityRepository.findById(activity.getId())).thenReturn(Optional.of(activity));
        when(participantRepository.findByActivityIdAndUserId(activity.getId(), user.getId())).thenReturn(Optional.of(approvedParticipant()));

        assertThrows(BusinessException.class, () -> activityService.checkIn(user.getEmail(), activity.getId(), new CheckInRequest("WRONG")));
    }

    @Test
    void checkIn_throwsConflict_whenAlreadyCheckedIn() {
        ActivityParticipant participant = approvedParticipant();
        participant.setConfirmedAt(LocalDateTime.now());
        when(activityRepository.findById(activity.getId())).thenReturn(Optional.of(activity));
        when(participantRepository.findByActivityIdAndUserId(activity.getId(), user.getId())).thenReturn(Optional.of(participant));

        assertThrows(ConflictException.class, () -> activityService.checkIn(user.getEmail(), activity.getId(), new CheckInRequest("ABC123")));
    }

    @Test
    void checkIn_throwsForbidden_whenActivityCompleted() {
        activity.setCompletedAt(LocalDateTime.now());
        when(activityRepository.findById(activity.getId())).thenReturn(Optional.of(activity));

        assertThrows(ForbiddenException.class, () -> activityService.checkIn(user.getEmail(), activity.getId(), new CheckInRequest("ABC123")));
    }

    @Test
    void checkIn_grantsAchievement_whenFirstCheckin() {
        when(activityRepository.findById(activity.getId())).thenReturn(Optional.of(activity));
        when(participantRepository.findByActivityIdAndUserId(activity.getId(), user.getId())).thenReturn(Optional.of(approvedParticipant()));
        when(participantRepository.countByUserIdAndConfirmedAtIsNotNull(user.getId())).thenReturn(0L);

        activityService.checkIn(user.getEmail(), activity.getId(), new CheckInRequest("ABC123"));

        verify(achievementService).checkAndGrant(user, "FIRST_CHECKIN");
    }

    @Test
    void unsubscribe_removesParticipant() {
        ActivityParticipant participant = approvedParticipant();
        when(activityRepository.findById(activity.getId())).thenReturn(Optional.of(activity));
        when(participantRepository.findByActivityIdAndUserId(activity.getId(), user.getId())).thenReturn(Optional.of(participant));

        activityService.unsubscribe(user.getEmail(), activity.getId());

        verify(participantRepository).delete(participant);
    }

    @Test
    void unsubscribe_throwsBadRequest_whenAlreadyCheckedIn() {
        ActivityParticipant participant = approvedParticipant();
        participant.setConfirmedAt(LocalDateTime.now());
        when(activityRepository.findById(activity.getId())).thenReturn(Optional.of(activity));
        when(participantRepository.findByActivityIdAndUserId(activity.getId(), user.getId())).thenReturn(Optional.of(participant));

        assertThrows(BusinessException.class, () -> activityService.unsubscribe(user.getEmail(), activity.getId()));
    }

    @Test
    void concludeActivity_setsCompletedAt() {
        when(activityRepository.findById(activity.getId())).thenReturn(Optional.of(activity));

        activityService.concludeActivity(creator.getEmail(), activity.getId());

        assertTrue(activity.getCompletedAt() != null);
    }

    @Test
    void concludeActivity_throwsForbidden_whenNotCreator() {
        when(activityRepository.findById(activity.getId())).thenReturn(Optional.of(activity));

        assertThrows(ForbiddenException.class, () -> activityService.concludeActivity(user.getEmail(), activity.getId()));
    }

    @Test
    void approveParticipant_updatesApproved() {
        ActivityParticipant participant = approvedParticipant();
        participant.setApproved(false);
        when(activityRepository.findById(activity.getId())).thenReturn(Optional.of(activity));
        when(participantRepository.findById(participant.getId())).thenReturn(Optional.of(participant));

        activityService.approveParticipant(creator.getEmail(), activity.getId(), new ApproveParticipantRequest(participant.getId(), true));

        assertTrue(participant.getApproved());
    }

    @Test
    void approveParticipant_throwsForbidden_whenNotCreator() {
        when(activityRepository.findById(activity.getId())).thenReturn(Optional.of(activity));

        assertThrows(ForbiddenException.class, () -> activityService.approveParticipant(user.getEmail(), activity.getId(), new ApproveParticipantRequest(UUID.randomUUID(), true)));
    }

    @Test
    void deleteActivity_softDeletes() {
        when(activityRepository.findById(activity.getId())).thenReturn(Optional.of(activity));

        activityService.deleteActivity(creator.getEmail(), activity.getId());

        assertTrue(activity.getDeletedAt() != null);
    }

    @Test
    void deleteActivity_throwsForbidden_whenNotCreator() {
        when(activityRepository.findById(activity.getId())).thenReturn(Optional.of(activity));

        assertThrows(ForbiddenException.class, () -> activityService.deleteActivity(user.getEmail(), activity.getId()));
    }

    @Test
    void listActivities_prioritizesPreferences_whenNoTypeFilter() {
        ActivityType preferredType = ActivityType.builder().id(UUID.randomUUID()).name("Arte").build();
        Activity preferred = activity("Preferida", creator, preferredType, false);
        Activity regular = activity("Comum", creator, type, false);
        when(preferencesRepository.findByUserId(user.getId())).thenReturn(List.of(Preferences.builder().user(user).type(preferredType).build()));
        when(activityRepository.findAll()).thenReturn(List.of(regular, preferred));

        ActivityPageResponse response = activityService.listActivities(user.getEmail(), 1, 10, null, "createdAt", "desc");

        assertEquals("Preferida", response.activities().getFirst().title());
    }

    @Test
    void listActivities_filtersExactly_whenTypeIdProvided() {
        ActivityType otherType = ActivityType.builder().id(UUID.randomUUID()).name("Arte").build();
        Activity other = activity("Arte", creator, otherType, false);
        when(activityRepository.findAll()).thenReturn(List.of(activity, other));

        ActivityPageResponse response = activityService.listActivities(user.getEmail(), 1, 10, type.getId(), "createdAt", "desc");

        assertEquals(1, response.totalActivities());
        assertEquals("Workshop", response.activities().getFirst().title());
    }

    private CreateActivityRequest createRequest(boolean privateActivity) {
        CreateActivityRequest request = new CreateActivityRequest();
        request.setTitle("Workshop");
        request.setDescription("Descricao");
        request.setTypeId(type.getId());
        request.setLatitude(1.0);
        request.setLongitude(2.0);
        request.setImage(new MockMultipartFile("image", "image.png", "image/png", new byte[] {1}));
        request.setScheduledDate(LocalDateTime.now().plusDays(1));
        request.setPrivateActivity(privateActivity);
        return request;
    }

    private User user(String email) {
        return User.builder()
            .id(UUID.randomUUID())
            .name(email)
            .email(email)
            .cpf(UUID.randomUUID().toString().substring(0, 14))
            .password("encoded")
            .avatar("default-avatar.png")
            .xp(0)
            .level(1)
            .build();
    }

    private Activity activity(String title, User creator, ActivityType type, boolean privateActivity) {
        Activity activity = Activity.builder()
            .id(UUID.randomUUID())
            .title(title)
            .description("Descricao")
            .type(type)
            .confirmationCode("ABC123")
            .image("http://image")
            .scheduledDate(LocalDateTime.now().plusDays(1))
            .createdAt(LocalDateTime.now())
            .privateActivity(privateActivity)
            .creator(creator)
            .build();
        activity.setAddress(ActivityAddress.builder().activity(activity).latitude(1.0).longitude(2.0).build());
        return activity;
    }

    private ActivityParticipant approvedParticipant() {
        return ActivityParticipant.builder()
            .id(UUID.randomUUID())
            .activity(activity)
            .user(user)
            .approved(true)
            .build();
    }

    private ActivityResponse response(String title) {
        return new ActivityResponse(
            UUID.randomUUID(),
            title,
            "Descricao",
            "Tecnologia",
            "http://image",
            null,
            0L,
            new ActivityResponse.AddressResponse(1.0, 2.0),
            LocalDateTime.now(),
            LocalDateTime.now(),
            null,
            false,
            null,
            null
        );
    }
}

