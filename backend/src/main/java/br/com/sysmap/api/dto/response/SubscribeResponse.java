package br.com.sysmap.api.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import java.util.UUID;

public record SubscribeResponse(
    UUID id,

    @Schema(example = "APPROVED")
    String subscriptionStatus,

    String confirmationCode,
    UUID activityId,
    UUID userId
) {
}

