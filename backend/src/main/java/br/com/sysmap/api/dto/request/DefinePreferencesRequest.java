package br.com.sysmap.api.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;
import java.util.UUID;

public record DefinePreferencesRequest(
    @Schema(example = "[\"550e8400-e29b-41d4-a716-446655440000\"]")
    @NotEmpty
    List<UUID> typeIds
) {
}

