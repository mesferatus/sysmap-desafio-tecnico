package br.com.sysmap.api.service;

import br.com.sysmap.api.dto.request.ApproveParticipantRequest;
import br.com.sysmap.api.dto.request.CheckInRequest;
import br.com.sysmap.api.dto.request.CreateActivityRequest;
import br.com.sysmap.api.dto.request.UpdateActivityRequest;
import br.com.sysmap.api.dto.response.ActivityPageResponse;
import br.com.sysmap.api.dto.response.ActivityResponse;
import br.com.sysmap.api.dto.response.ParticipantResponse;
import br.com.sysmap.api.dto.response.SubscribeResponse;
import br.com.sysmap.api.entity.Activity;
import br.com.sysmap.api.entity.ActivityAddress;
import br.com.sysmap.api.entity.ActivityParticipant;
import br.com.sysmap.api.entity.ActivityType;
import br.com.sysmap.api.entity.Preferences;
import br.com.sysmap.api.entity.User;
import br.com.sysmap.api.exception.BusinessException;
import br.com.sysmap.api.exception.ConflictException;
import br.com.sysmap.api.exception.ForbiddenException;
import br.com.sysmap.api.exception.NotFoundException;
import br.com.sysmap.api.mapper.ActivityMapper;
import br.com.sysmap.api.repository.ActivityParticipantRepository;
import br.com.sysmap.api.repository.ActivityRepository;
import br.com.sysmap.api.repository.ActivityTypeRepository;
import br.com.sysmap.api.repository.PreferencesRepository;
import br.com.sysmap.api.repository.UserRepository;
import br.com.sysmap.api.util.ConfirmationCodeGenerator;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ActivityService {

    public static final int XP_PER_CHECKIN = 50;
    public static final int XP_PER_PARTICIPANT = 30;

    private final ActivityRepository activityRepository;
    private final ActivityTypeRepository activityTypeRepository;
    private final ActivityParticipantRepository participantRepository;
    private final PreferencesRepository preferencesRepository;
    private final UserRepository userRepository;
    private final StorageService storageService;
    private final AchievementService achievementService;
    private final UserService userService;
    private final ActivityMapper activityMapper;

    @Transactional(readOnly = true)
    public List<ActivityType> listTypes() {
        return activityTypeRepository.findAll();
    }

    @Transactional
    public ActivityResponse createActivity(String email, CreateActivityRequest request) {
        User creator = userService.getActiveUserByEmail(email);
        validateCreateRequest(request);
        ActivityType type = activityTypeRepository.findById(request.getTypeId())
            .orElseThrow(() -> new BusinessException("Informe os campos obrigatórios corretamente."));

        boolean firstActivity = activityRepository.countByCreatorId(creator.getId()) == 0;
        String imageUrl = storageService.uploadFile(request.getImage(), "activity-images");

        Activity activity = Activity.builder()
            .title(request.getTitle())
            .description(request.getDescription())
            .type(type)
            .confirmationCode(ConfirmationCodeGenerator.generate())
            .image(imageUrl)
            .scheduledDate(request.getScheduledDate())
            .privateActivity(Boolean.TRUE.equals(request.getPrivateActivity()))
            .creator(creator)
            .build();

        ActivityAddress address = ActivityAddress.builder()
            .activity(activity)
            .latitude(request.getLatitude())
            .longitude(request.getLongitude())
            .build();
        activity.setAddress(address);

        Activity saved = activityRepository.save(activity);
        if (firstActivity) {
            achievementService.checkAndGrant(creator, "FIRST_ACTIVITY");
        }
        return toResponse(saved, creator);
    }

    @Transactional(readOnly = true)
    public ActivityPageResponse listActivities(String email, int page, int pageSize, UUID typeId, String orderBy, String order) {
        User user = userService.getActiveUserByEmail(email);
        List<ActivityResponse> activities = filteredActivities(user, typeId, orderBy, order).stream()
            .map(activity -> toResponse(activity, user))
            .toList();
        return toPage(activities, page, pageSize);
    }

    @Transactional(readOnly = true)
    public List<ActivityResponse> listActivitiesAll(String email, UUID typeId, String orderBy, String order) {
        User user = userService.getActiveUserByEmail(email);
        return filteredActivities(user, typeId, orderBy, order).stream()
            .map(activity -> toResponse(activity, user))
            .toList();
    }

    @Transactional(readOnly = true)
    public ActivityPageResponse listCreatedActivities(String email, int page, int pageSize) {
        User user = userService.getActiveUserByEmail(email);
        List<ActivityResponse> responses = activityRepository.findByCreatorId(user.getId()).stream()
            .sorted(Comparator.comparing(Activity::getCreatedAt, Comparator.nullsLast(Comparator.naturalOrder())).reversed())
            .map(activity -> toResponse(activity, user))
            .toList();
        return toPage(responses, page, pageSize);
    }

    @Transactional(readOnly = true)
    public List<ActivityResponse> listCreatedActivitiesAll(String email) {
        User user = userService.getActiveUserByEmail(email);
        return activityRepository.findByCreatorId(user.getId()).stream()
            .sorted(Comparator.comparing(Activity::getCreatedAt, Comparator.nullsLast(Comparator.naturalOrder())).reversed())
            .map(activity -> toResponse(activity, user))
            .toList();
    }

    @Transactional(readOnly = true)
    public ActivityPageResponse listParticipantActivities(String email, int page, int pageSize) {
        User user = userService.getActiveUserByEmail(email);
        List<ActivityResponse> responses = participantRepository.findByUserId(user.getId()).stream()
            .map(ActivityParticipant::getActivity)
            .sorted(Comparator.comparing(Activity::getCreatedAt, Comparator.nullsLast(Comparator.naturalOrder())).reversed())
            .map(activity -> toResponse(activity, user))
            .toList();
        return toPage(responses, page, pageSize);
    }

    @Transactional(readOnly = true)
    public List<ActivityResponse> listParticipantActivitiesAll(String email) {
        User user = userService.getActiveUserByEmail(email);
        return participantRepository.findByUserId(user.getId()).stream()
            .map(ActivityParticipant::getActivity)
            .sorted(Comparator.comparing(Activity::getCreatedAt, Comparator.nullsLast(Comparator.naturalOrder())).reversed())
            .map(activity -> toResponse(activity, user))
            .toList();
    }

    @Transactional(readOnly = true)
    public List<ParticipantResponse> listParticipants(UUID activityId) {
        findActivityOrThrow(activityId, false);
        return participantRepository.findByActivityId(activityId).stream()
            .map(participant -> new ParticipantResponse(
                participant.getId(),
                participant.getUser().getId(),
                participant.getUser().getName(),
                participant.getUser().getAvatar(),
                subscriptionStatus(participant),
                participant.getConfirmedAt()
            ))
            .toList();
    }

    @Transactional
    public SubscribeResponse subscribe(String email, UUID activityId) {
        User user = userService.getActiveUserByEmail(email);
        Activity activity = findActivityOrThrow(activityId, true);

        if (activity.getCompletedAt() != null) {
            throw new ForbiddenException("Não é possível se inscrever em uma atividade concluída.");
        }
        if (activity.getDeletedAt() != null) {
            throw new NotFoundException("Atividade não encontrada.");
        }
        if (activity.getCreator().getId().equals(user.getId())) {
            throw new ForbiddenException("O criador da atividade não pode se inscrever como um participante.");
        }
        if (participantRepository.existsByActivityIdAndUserId(activityId, user.getId())) {
            throw new ConflictException("Você já se registrou nesta atividade.");
        }

        ActivityParticipant participant = ActivityParticipant.builder()
            .activity(activity)
            .user(user)
            .approved(!Boolean.TRUE.equals(activity.getPrivateActivity()))
            .build();
        ActivityParticipant saved = participantRepository.save(participant);
        return new SubscribeResponse(
            saved.getId(),
            subscriptionStatus(saved),
            null,
            activity.getId(),
            user.getId()
        );
    }

    @Transactional
    public ActivityResponse updateActivity(String email, UUID activityId, UpdateActivityRequest request) {
        User user = userService.getActiveUserByEmail(email);
        Activity activity = findActivityOrThrow(activityId, false);
        ensureCreator(activity, user, "Apenas o criador da atividade pode editá-la.");

        if (request.getTitle() != null && !request.getTitle().isBlank()) {
            activity.setTitle(request.getTitle());
        }
        if (request.getDescription() != null && !request.getDescription().isBlank()) {
            activity.setDescription(request.getDescription());
        }
        if (request.getTypeId() != null) {
            ActivityType type = activityTypeRepository.findById(request.getTypeId())
                .orElseThrow(() -> new BusinessException("Informe os campos obrigatórios corretamente."));
            activity.setType(type);
        }
        if (request.getImage() != null && !request.getImage().isEmpty()) {
            activity.setImage(storageService.uploadFile(request.getImage(), "activity-images"));
        }
        if (request.getScheduledDate() != null) {
            activity.setScheduledDate(request.getScheduledDate());
        }
        if (request.getPrivateActivity() != null) {
            activity.setPrivateActivity(request.getPrivateActivity());
        }
        if (request.getLatitude() != null || request.getLongitude() != null) {
            ActivityAddress address = activity.getAddress();
            if (address == null) {
                address = ActivityAddress.builder().activity(activity).build();
                activity.setAddress(address);
            }
            if (request.getLatitude() != null) {
                address.setLatitude(request.getLatitude());
            }
            if (request.getLongitude() != null) {
                address.setLongitude(request.getLongitude());
            }
        }

        return toResponse(activityRepository.save(activity), user);
    }

    @Transactional
    public void concludeActivity(String email, UUID activityId) {
        User user = userService.getActiveUserByEmail(email);
        Activity activity = findActivityOrThrow(activityId, false);
        ensureCreator(activity, user, "Apenas o criador da atividade pode concluí-la.");
        if (activity.getCompletedAt() != null) {
            throw new ConflictException("Atividade já concluída.");
        }

        boolean firstConcluded = activityRepository.countByCreatorIdAndCompletedAtIsNotNull(user.getId()) == 0;
        activity.setCompletedAt(LocalDateTime.now());
        activityRepository.save(activity);
        if (firstConcluded) {
            achievementService.checkAndGrant(user, "FIRST_CONCLUDED");
        }
    }

    @Transactional
    public String approveParticipant(String email, UUID activityId, ApproveParticipantRequest request) {
        User user = userService.getActiveUserByEmail(email);
        Activity activity = findActivityOrThrow(activityId, false);
        ensureCreator(activity, user, "Apenas o criador da atividade pode aprovar ou negar participantes.");

        ActivityParticipant participant = participantRepository.findById(request.participantId())
            .filter(item -> item.getActivity().getId().equals(activityId))
            .orElseThrow(() -> new NotFoundException("Participante não encontrado."));

        participant.setApproved(Boolean.TRUE.equals(request.approved()));
        participantRepository.save(participant);
        return Boolean.TRUE.equals(request.approved())
            ? "Solicitação de participação aprovada com sucesso."
            : "Solicitação de participação negada com sucesso.";
    }

    @Transactional
    public void checkIn(String email, UUID activityId, CheckInRequest request) {
        User user = userService.getActiveUserByEmail(email);
        Activity activity = findActivityOrThrow(activityId, false);

        if (activity.getCompletedAt() != null) {
            throw new ForbiddenException("Não é possível confirmar presença em uma atividade concluída.");
        }

        ActivityParticipant participant = participantRepository.findByActivityIdAndUserId(activityId, user.getId())
            .filter(item -> Boolean.TRUE.equals(item.getApproved()))
            .orElseThrow(() -> new ForbiddenException("Apenas participantes aprovados na atividade podem fazer check-in."));

        if (participant.getConfirmedAt() != null) {
            throw new ConflictException("Você já confirmou sua participação nesta atividade.");
        }
        if (!activity.getConfirmationCode().equalsIgnoreCase(request.confirmationCode())) {
            throw new BusinessException("Código de confirmação incorreto.");
        }

        boolean firstCheckIn = participantRepository.countByUserIdAndConfirmedAtIsNotNull(user.getId()) == 0;
        participant.setConfirmedAt(LocalDateTime.now());
        participantRepository.save(participant);

        User creator = activity.getCreator();
        user.setXp(user.getXp() + XP_PER_CHECKIN);
        creator.setXp(creator.getXp() + XP_PER_PARTICIPANT);
        userRepository.save(user);
        userRepository.save(creator);

        userService.checkAndLevelUp(user);
        userService.checkAndLevelUp(creator);

        if (firstCheckIn) {
            achievementService.checkAndGrant(user, "FIRST_CHECKIN");
        }
    }

    @Transactional
    public void unsubscribe(String email, UUID activityId) {
        User user = userService.getActiveUserByEmail(email);
        findActivityOrThrow(activityId, false);
        ActivityParticipant participant = participantRepository.findByActivityIdAndUserId(activityId, user.getId())
            .orElseThrow(() -> new BusinessException("Você não se inscreveu nesta atividade."));

        if (participant.getConfirmedAt() != null) {
            throw new BusinessException("Não é possível cancelar sua inscrição, pois sua presença já foi confirmada.");
        }
        participantRepository.delete(participant);
    }

    @Transactional
    public void deleteActivity(String email, UUID activityId) {
        User user = userService.getActiveUserByEmail(email);
        Activity activity = findActivityOrThrow(activityId, false);
        ensureCreator(activity, user, "Apenas o criador da atividade pode excluí-la.");
        activity.setDeletedAt(LocalDateTime.now());
        activityRepository.save(activity);
    }

    private List<Activity> filteredActivities(User user, UUID typeId, String orderBy, String order) {
        Set<UUID> preferredTypeIds = preferencesRepository.findByUserId(user.getId()).stream()
            .map(Preferences::getType)
            .map(ActivityType::getId)
            .collect(java.util.stream.Collectors.toSet());

        Comparator<Activity> createdDesc = Comparator
            .comparing(Activity::getCreatedAt, Comparator.nullsLast(Comparator.naturalOrder()))
            .reversed();
        Comparator<Activity> comparator = typeId == null
            ? Comparator.<Activity, Integer>comparing(activity -> preferredTypeIds.contains(activity.getType().getId()) ? 0 : 1)
                .thenComparing(createdDesc)
            : comparator(orderBy, order);

        return activityRepository.findAll().stream()
            .filter(activity -> activity.getDeletedAt() == null)
            .filter(activity -> activity.getCompletedAt() == null)
            .filter(activity -> typeId == null || activity.getType().getId().equals(typeId))
            .filter(activity -> isVisibleTo(activity, user))
            .sorted(comparator)
            .toList();
    }

    private Comparator<Activity> comparator(String orderBy, String order) {
        Comparator<Activity> comparator = switch ((orderBy == null ? "createdAt" : orderBy).toLowerCase(Locale.ROOT)) {
            case "title" -> Comparator.comparing(Activity::getTitle, String.CASE_INSENSITIVE_ORDER);
            case "scheduleddate" -> Comparator.comparing(Activity::getScheduledDate, Comparator.nullsLast(Comparator.naturalOrder()));
            default -> Comparator.comparing(Activity::getCreatedAt, Comparator.nullsLast(Comparator.naturalOrder()));
        };
        if ("asc".equalsIgnoreCase(order)) {
            return comparator;
        }
        return comparator.reversed();
    }

    private boolean isVisibleTo(Activity activity, User user) {
        if (!Boolean.TRUE.equals(activity.getPrivateActivity())) {
            return true;
        }
        if (activity.getCreator().getId().equals(user.getId())) {
            return true;
        }
        return participantRepository.existsByActivityIdAndUserId(activity.getId(), user.getId());
    }

    private void validateCreateRequest(CreateActivityRequest request) {
        if (request == null
            || request.getTitle() == null
            || request.getTitle().isBlank()
            || request.getDescription() == null
            || request.getDescription().isBlank()
            || request.getTypeId() == null
            || request.getLatitude() == null
            || request.getLongitude() == null
            || request.getImage() == null
            || request.getScheduledDate() == null
            || request.getPrivateActivity() == null) {
            throw new BusinessException("Informe os campos obrigatórios corretamente.");
        }
    }

    private ActivityPageResponse toPage(List<ActivityResponse> activities, int page, int pageSize) {
        int safePage = Math.max(page, 1);
        int safePageSize = Math.max(pageSize, 1);
        int totalPages = (int) Math.ceil((double) activities.size() / safePageSize);
        int from = Math.min((safePage - 1) * safePageSize, activities.size());
        int to = Math.min(from + safePageSize, activities.size());
        List<ActivityResponse> content = activities.subList(from, to);
        Integer previous = safePage > 1 && totalPages > 0 ? safePage - 1 : null;
        Integer next = safePage < totalPages ? safePage + 1 : null;
        return new ActivityPageResponse(safePage, safePageSize, activities.size(), totalPages, previous, next, content);
    }

    private ActivityResponse toResponse(Activity activity, User currentUser) {
        ActivityParticipant participant = participantRepository
            .findByActivityIdAndUserId(activity.getId(), currentUser.getId())
            .orElse(null);
        boolean showConfirmationCode = activity.getCreator().getId().equals(currentUser.getId());
        long participantCount = participantRepository.countByActivityId(activity.getId());
        return activityMapper.toResponse(activity, participantCount, subscriptionStatus(participant), showConfirmationCode);
    }

    private String subscriptionStatus(ActivityParticipant participant) {
        if (participant == null) {
            return null;
        }
        if (participant.getConfirmedAt() != null) {
            return "CONFIRMED";
        }
        if (Boolean.TRUE.equals(participant.getApproved())) {
            return "APPROVED";
        }
        return "PENDING";
    }

    private Activity findActivityOrThrow(UUID id, boolean includeDeleted) {
        Activity activity = activityRepository.findById(id)
            .orElseThrow(() -> new NotFoundException("Atividade não encontrada."));
        if (!includeDeleted && activity.getDeletedAt() != null) {
            throw new NotFoundException("Atividade não encontrada.");
        }
        return activity;
    }

    private void ensureCreator(Activity activity, User user, String message) {
        if (!activity.getCreator().getId().equals(user.getId())) {
            throw new ForbiddenException(message);
        }
    }
}

