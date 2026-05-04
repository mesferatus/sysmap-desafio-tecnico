package br.com.sysmap.api.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;
import java.util.UUID;

public record UserResponse(
    @Schema(example = "550e8400-e29b-41d4-a716-446655440000")
    UUID id,

    @Schema(example = "Ada Lovelace")
    String name,

    @Schema(example = "ada@example.com")
    String email,

    @Schema(example = "123.456.789-00")
    String cpf,

    @Schema(example = "default-avatar.png")
    String avatar,

    @Schema(example = "50")
    Integer xp,

    @Schema(example = "1")
    Integer level,

    List<AchievementResponse> achievements
) {
}

