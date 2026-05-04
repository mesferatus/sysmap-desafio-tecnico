package br.com.sysmap.api.repository;

import br.com.sysmap.api.entity.ActivityParticipant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ActivityParticipantRepository extends JpaRepository<ActivityParticipant, UUID> {

    Optional<ActivityParticipant> findByActivityIdAndUserId(UUID activityId, UUID userId);

    boolean existsByActivityIdAndUserId(UUID activityId, UUID userId);

    List<ActivityParticipant> findByActivityId(UUID activityId);

    List<ActivityParticipant> findByUserId(UUID userId);

    long countByActivityId(UUID activityId);

    long countByUserIdAndConfirmedAtIsNotNull(UUID userId);
}

