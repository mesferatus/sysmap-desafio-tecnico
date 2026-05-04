package br.com.sysmap.api.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;

public record UpdateUserRequest(
    @Schema(example = "Ada Lovelace")
    String name,

    @Schema(example = "ada.updated@example.com")
    @Email
    String email,

    @Schema(example = "new-password")
    String password
) {
}

