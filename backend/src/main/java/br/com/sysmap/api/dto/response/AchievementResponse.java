package br.com.sysmap.api.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

public record AchievementResponse(
    @Schema(example = "Primeiro Check-in")
    String name,

    @Schema(example = "FIRST_CHECKIN")
    String criterion
) {
}

