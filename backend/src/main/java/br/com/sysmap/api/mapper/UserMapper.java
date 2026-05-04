package br.com.sysmap.api.mapper;

import br.com.sysmap.api.dto.response.AchievementResponse;
import br.com.sysmap.api.dto.response.UserResponse;
import br.com.sysmap.api.dto.response.UserSummaryResponse;
import br.com.sysmap.api.entity.User;
import br.com.sysmap.api.entity.UserAchievement;
import java.util.List;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface UserMapper {

    default UserResponse toResponse(User user) {
        return new UserResponse(
            user.getId(),
            user.getName(),
            user.getEmail(),
            user.getCpf(),
            user.getAvatar(),
            user.getXp(),
            user.getLevel(),
            toAchievements(user.getAchievements())
        );
    }

    default UserSummaryResponse toSummary(User user) {
        return new UserSummaryResponse(user.getId(), user.getName(), user.getAvatar());
    }

    default List<AchievementResponse> toAchievements(List<UserAchievement> userAchievements) {
        if (userAchievements == null) {
            return List.of();
        }
        return userAchievements.stream()
            .map(UserAchievement::getAchievement)
            .map(achievement -> new AchievementResponse(achievement.getName(), achievement.getCriterion()))
            .toList();
    }
}

