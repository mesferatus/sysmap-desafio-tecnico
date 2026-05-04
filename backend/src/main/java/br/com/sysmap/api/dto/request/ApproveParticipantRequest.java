package br.com.sysmap.api.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record ApproveParticipantRequest(
    @Schema(example = "550e8400-e29b-41d4-a716-446655440000")
    @NotNull
    UUID participantId,

    @Schema(example = "true")
    @NotNull
    Boolean approved
) {
}

