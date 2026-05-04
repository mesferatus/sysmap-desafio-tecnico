package br.com.sysmap.api.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import org.springframework.context.annotation.Configuration;

@Configuration
@SecurityScheme(
    name = "bearerAuth",
    type = SecuritySchemeType.HTTP,
    scheme = "bearer",
    bearerFormat = "JWT",
    description = "Insira o token JWT obtido no endpoint /auth/sign-in"
)
@OpenAPIDefinition(
    info = @Info(
        title = "Bootcamp Sysmap 2026 - Back-end API",
        version = "1.0",
        description = "API da plataforma de atividades do Bootcamp Fullstack 2026-1"
    )
)
public class SwaggerConfig {
}

