package br.com.sysmap.api.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record RegisterRequest(
    @Schema(example = "Ada Lovelace")
    @NotBlank
    String name,

    @Schema(example = "ada@example.com")
    @NotBlank
    @Email
    String email,

    @Schema(example = "123.456.789-00")
    @NotBlank
    String cpf,

    @Schema(example = "123456")
    @NotBlank
    String password
) {
}

