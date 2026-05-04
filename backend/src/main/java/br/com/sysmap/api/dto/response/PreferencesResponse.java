package br.com.sysmap.api.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import java.util.UUID;

@Schema(name = "UserPreferencesDTO")
public record PreferencesResponse(
    @Schema(example = "550e8400-e29b-41d4-a716-446655440000")
    UUID typeId,

    @Schema(example = "Tecnologia")
    String typeName,

    @Schema(example = "Meetups, hackathons e workshops de tech")
    String typeDescription
) {
}

