package br.com.sysmap.api.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;
import java.util.UUID;

public record ActivityResponse(
    UUID id,
    String title,
    String description,
    String type,
    String image,
    String confirmationCode,
    Long participantCount,
    AddressResponse address,
    LocalDateTime scheduledDate,
    LocalDateTime createdAt,
    LocalDateTime completedAt,

    @JsonProperty("private")
    @Schema(name = "private", example = "false")
    Boolean privateActivity,

    UserSummaryResponse creator,

    @Schema(example = "APPROVED")
    String userSubscriptionStatus
) {

    public record AddressResponse(Double latitude, Double longitude) {
    }
}

