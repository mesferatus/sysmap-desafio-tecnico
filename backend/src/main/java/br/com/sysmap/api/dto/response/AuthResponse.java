package br.com.sysmap.api.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;
import java.util.UUID;

public record AuthResponse(
    @Schema(example = "eyJhbGciOiJIUzI1NiJ9...")
    String token,

    UUID id,
    String name,
    String email,
    String cpf,
    String avatar,
    Integer xp,
    Integer level,
    List<AchievementResponse> achievements
) {
}

