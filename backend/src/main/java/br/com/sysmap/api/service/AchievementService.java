package br.com.sysmap.api.service;

import br.com.sysmap.api.entity.Achievement;
import br.com.sysmap.api.entity.User;
import br.com.sysmap.api.entity.UserAchievement;
import br.com.sysmap.api.repository.AchievementRepository;
import br.com.sysmap.api.repository.UserAchievementRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AchievementService {

    private final AchievementRepository achievementRepository;
    private final UserAchievementRepository userAchievementRepository;

    @Transactional
    public void checkAndGrant(User user, String criterion) {
        Achievement achievement = achievementRepository.findByCriterion(criterion).orElse(null);
        if (achievement == null || user.getId() == null) {
            return;
        }

        boolean alreadyHas = userAchievementRepository.existsByUserIdAndAchievementId(user.getId(), achievement.getId());
        if (!alreadyHas) {
            UserAchievement userAchievement = UserAchievement.builder()
                .user(user)
                .achievement(achievement)
                .build();
            userAchievementRepository.save(userAchievement);
        }
    }
}

