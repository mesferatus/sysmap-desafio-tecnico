package br.com.sysmap.api.repository;

import br.com.sysmap.api.entity.UserAchievement;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserAchievementRepository extends JpaRepository<UserAchievement, UUID> {

    boolean existsByUserIdAndAchievementId(UUID userId, UUID achievementId);

    List<UserAchievement> findByUserId(UUID userId);
}

