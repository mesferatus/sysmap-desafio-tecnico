package br.com.sysmap.api.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;
import java.util.UUID;
import lombok.Getter;
import lombok.Setter;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.multipart.MultipartFile;

@Getter
@Setter
public class CreateActivityRequest {

    @Schema(example = "Workshop de Java")
    @NotBlank
    private String title;

    @Schema(example = "Aprenda boas praticas com Spring Boot")
    @NotBlank
    private String description;

    @Schema(example = "550e8400-e29b-41d4-a716-446655440000")
    @NotNull
    private UUID typeId;

    @Schema(example = "-23.55052")
    @NotNull
    private Double latitude;

    @Schema(example = "-46.633308")
    @NotNull
    private Double longitude;

    @NotNull
    private MultipartFile image;

    @Schema(example = "2026-06-01T19:00:00")
    @NotNull
    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
    private LocalDateTime scheduledDate;

    @Schema(name = "private", example = "false")
    @NotNull
    private Boolean privateActivity;
}

