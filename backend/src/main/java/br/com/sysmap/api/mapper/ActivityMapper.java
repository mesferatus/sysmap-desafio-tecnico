package br.com.sysmap.api.mapper;

import br.com.sysmap.api.dto.response.ActivityResponse;
import br.com.sysmap.api.entity.Activity;
import org.mapstruct.Mapper;
import org.springframework.beans.factory.annotation.Autowired;

@Mapper(componentModel = "spring", uses = UserMapper.class)
public abstract class ActivityMapper {

    @Autowired
    protected UserMapper userMapper;

    public ActivityResponse toResponse(
        Activity activity,
        long participantCount,
        String userSubscriptionStatus,
        boolean showConfirmationCode
    ) {
        ActivityResponse.AddressResponse address = null;
        if (activity.getAddress() != null) {
            address = new ActivityResponse.AddressResponse(
                activity.getAddress().getLatitude(),
                activity.getAddress().getLongitude()
            );
        }

        return new ActivityResponse(
            activity.getId(),
            activity.getTitle(),
            activity.getDescription(),
            activity.getType().getName(),
            activity.getImage(),
            showConfirmationCode ? activity.getConfirmationCode() : null,
            participantCount,
            address,
            activity.getScheduledDate(),
            activity.getCreatedAt(),
            activity.getCompletedAt(),
            activity.getPrivateActivity(),
            userMapper.toSummary(activity.getCreator()),
            userSubscriptionStatus
        );
    }
}

