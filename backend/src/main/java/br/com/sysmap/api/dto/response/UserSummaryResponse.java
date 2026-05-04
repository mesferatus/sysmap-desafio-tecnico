package br.com.sysmap.api.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import java.util.UUID;

public record UserSummaryResponse(
    @Schema(example = "550e8400-e29b-41d4-a716-446655440000")
    UUID id,

    @Schema(example = "Ada Lovelace")
    String name,

    @Schema(example = "http://localhost:4566/user-avatars/avatar.png")
    String avatar
) {
}

