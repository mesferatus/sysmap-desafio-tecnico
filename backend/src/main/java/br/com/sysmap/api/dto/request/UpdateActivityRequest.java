package br.com.sysmap.api.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;
import java.util.UUID;
import lombok.Getter;
import lombok.Setter;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.multipart.MultipartFile;

@Getter
@Setter
public class UpdateActivityRequest {

    @Schema(example = "Workshop de Java atualizado")
    private String title;

    @Schema(example = "Descricao atualizada")
    private String description;

    @Schema(example = "550e8400-e29b-41d4-a716-446655440000")
    private UUID typeId;

    @Schema(example = "-23.55052")
    private Double latitude;

    @Schema(example = "-46.633308")
    private Double longitude;

    private MultipartFile image;

    @Schema(example = "2026-06-01T19:00:00")
    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
    private LocalDateTime scheduledDate;

    @Schema(name = "private", example = "true")
    private Boolean privateActivity;
}

