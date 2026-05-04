package br.com.sysmap.api.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

public record CheckInRequest(
    @Schema(example = "AB1C2D")
    @NotBlank
    String confirmationCode
) {
}

