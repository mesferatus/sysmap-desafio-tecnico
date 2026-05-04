package br.com.sysmap.api.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;
import java.util.UUID;

public record ParticipantResponse(
    UUID id,
    UUID userId,
    String name,
    String avatar,

    @Schema(example = "APPROVED")
    String subscriptionStatus,

    LocalDateTime confirmedAt
) {
}

