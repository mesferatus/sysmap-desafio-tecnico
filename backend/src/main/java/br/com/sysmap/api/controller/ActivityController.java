package br.com.sysmap.api.controller;

import br.com.sysmap.api.dto.request.ApproveParticipantRequest;
import br.com.sysmap.api.dto.request.CheckInRequest;
import br.com.sysmap.api.dto.request.CreateActivityRequest;
import br.com.sysmap.api.dto.request.UpdateActivityRequest;
import br.com.sysmap.api.dto.response.ActivityPageResponse;
import br.com.sysmap.api.dto.response.ActivityResponse;
import br.com.sysmap.api.dto.response.ParticipantResponse;
import br.com.sysmap.api.dto.response.SubscribeResponse;
import br.com.sysmap.api.entity.ActivityType;
import br.com.sysmap.api.service.ActivityService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.security.Principal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/activities")
@RequiredArgsConstructor
@Tag(name = "Atividades")
@SecurityRequirement(name = "bearerAuth")
public class ActivityController {

    private final ActivityService activityService;

    @Operation(summary = "Listar tipos", description = "Lista todos os tipos de atividade disponíveis.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Tipos retornados"),
        @ApiResponse(responseCode = "401", description = "Autenticação necessária")
    })
    @GetMapping("/types")
    public ResponseEntity<List<ActivityType>> listTypes() {
        return ResponseEntity.ok(activityService.listTypes());
    }

    @Operation(summary = "Listar atividades", description = "Lista atividades abertas com paginação e visibilidade por usuário.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Atividades retornadas"),
        @ApiResponse(responseCode = "401", description = "Autenticação necessária")
    })
    @GetMapping
    public ResponseEntity<ActivityPageResponse> listActivities(
        Principal principal,
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "10") int pageSize,
        @RequestParam(required = false) UUID typeId,
        @RequestParam(defaultValue = "createdAt") String orderBy,
        @RequestParam(defaultValue = "desc") String order
    ) {
        return ResponseEntity.ok(activityService.listActivities(principal.getName(), page, pageSize, typeId, orderBy, order));
    }

    @Operation(summary = "Listar todas as atividades", description = "Lista atividades abertas sem paginação.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Atividades retornadas"),
        @ApiResponse(responseCode = "401", description = "Autenticação necessária")
    })
    @GetMapping("/all")
    public ResponseEntity<List<ActivityResponse>> listActivitiesAll(
        Principal principal,
        @RequestParam(required = false) UUID typeId,
        @RequestParam(defaultValue = "createdAt") String orderBy,
        @RequestParam(defaultValue = "desc") String order
    ) {
        return ResponseEntity.ok(activityService.listActivitiesAll(principal.getName(), typeId, orderBy, order));
    }

    @Operation(summary = "Atividades criadas", description = "Lista atividades criadas pelo usuário autenticado.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Atividades retornadas"),
        @ApiResponse(responseCode = "401", description = "Autenticação necessária")
    })
    @GetMapping("/user/creator")
    public ResponseEntity<ActivityPageResponse> listCreated(
        Principal principal,
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "10") int pageSize
    ) {
        return ResponseEntity.ok(activityService.listCreatedActivities(principal.getName(), page, pageSize));
    }

    @Operation(summary = "Todas as atividades criadas", description = "Lista todas as atividades criadas pelo usuário.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Atividades retornadas"),
        @ApiResponse(responseCode = "401", description = "Autenticação necessária")
    })
    @GetMapping("/user/creator/all")
    public ResponseEntity<List<ActivityResponse>> listCreatedAll(Principal principal) {
        return ResponseEntity.ok(activityService.listCreatedActivitiesAll(principal.getName()));
    }

    @Operation(summary = "Atividades como participante", description = "Lista atividades em que o usuário está inscrito.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Atividades retornadas"),
        @ApiResponse(responseCode = "401", description = "Autenticação necessária")
    })
    @GetMapping("/user/participant")
    public ResponseEntity<ActivityPageResponse> listParticipant(
        Principal principal,
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "10") int pageSize
    ) {
        return ResponseEntity.ok(activityService.listParticipantActivities(principal.getName(), page, pageSize));
    }

    @Operation(summary = "Todas como participante", description = "Lista todas as atividades em que o usuário está inscrito.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Atividades retornadas"),
        @ApiResponse(responseCode = "401", description = "Autenticação necessária")
    })
    @GetMapping("/user/participant/all")
    public ResponseEntity<List<ActivityResponse>> listParticipantAll(Principal principal) {
        return ResponseEntity.ok(activityService.listParticipantActivitiesAll(principal.getName()));
    }

    @Operation(summary = "Participantes", description = "Lista participantes de uma atividade.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Participantes retornados"),
        @ApiResponse(responseCode = "404", description = "Atividade não encontrada"),
        @ApiResponse(responseCode = "401", description = "Autenticação necessária")
    })
    @GetMapping("/{id}/participants")
    public ResponseEntity<List<ParticipantResponse>> listParticipants(@PathVariable UUID id) {
        return ResponseEntity.ok(activityService.listParticipants(id));
    }

    @Operation(summary = "Criar atividade", description = "Cria uma atividade e faz upload da imagem.")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Atividade criada"),
        @ApiResponse(responseCode = "400", description = "Campos ou imagem inválidos"),
        @ApiResponse(responseCode = "401", description = "Autenticação necessária")
    })
    @PostMapping(value = "/new", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ActivityResponse> createActivity(
        Principal principal,
        @RequestParam String title,
        @RequestParam String description,
        @RequestParam UUID typeId,
        @RequestParam(required = false) String address,
        @RequestParam(required = false) Double latitude,
        @RequestParam(required = false) Double longitude,
        @RequestPart("image") MultipartFile image,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime scheduledDate,
        @RequestParam(name = "private", required = false) Boolean privateActivity,
        @RequestParam(name = "isPrivate", required = false) Boolean isPrivate
    ) {
        CreateActivityRequest request = new CreateActivityRequest();
        request.setTitle(title);
        request.setDescription(description);
        request.setTypeId(typeId);
        request.setLatitude(latitude != null ? latitude : 0.0);
        request.setLongitude(longitude != null ? longitude : 0.0);
        request.setImage(image);
        request.setScheduledDate(scheduledDate);
        request.setPrivateActivity(resolvePrivacy(privateActivity, isPrivate));
        return ResponseEntity.status(HttpStatus.CREATED).body(activityService.createActivity(principal.getName(), request));
    }

    @Operation(summary = "Inscrever-se", description = "Inscreve o usuário autenticado em uma atividade.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Inscrição realizada"),
        @ApiResponse(responseCode = "403", description = "Inscrição proibida"),
        @ApiResponse(responseCode = "404", description = "Atividade não encontrada"),
        @ApiResponse(responseCode = "409", description = "Usuário já inscrito")
    })
    @PostMapping("/{id}/subscribe")
    public ResponseEntity<SubscribeResponse> subscribe(Principal principal, @PathVariable UUID id) {
        return ResponseEntity.ok(activityService.subscribe(principal.getName(), id));
    }

    @Operation(summary = "Atualizar atividade", description = "Atualiza campos de uma atividade criada pelo usuário.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Atividade atualizada"),
        @ApiResponse(responseCode = "400", description = "Campos ou imagem inválidos"),
        @ApiResponse(responseCode = "403", description = "Apenas o criador pode editar"),
        @ApiResponse(responseCode = "404", description = "Atividade não encontrada")
    })
    @PutMapping(value = "/{id}/update", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ActivityResponse> updateActivity(
        Principal principal,
        @PathVariable UUID id,
        @RequestParam(required = false) String title,
        @RequestParam(required = false) String description,
        @RequestParam(required = false) UUID typeId,
        @RequestParam(required = false) String address,
        @RequestParam(required = false) Double latitude,
        @RequestParam(required = false) Double longitude,
        @RequestPart(value = "image", required = false) MultipartFile image,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime scheduledDate,
        @RequestParam(name = "private", required = false) Boolean privateActivity,
        @RequestParam(name = "isPrivate", required = false) Boolean isPrivate
    ) {
        UpdateActivityRequest request = new UpdateActivityRequest();
        request.setTitle(title);
        request.setDescription(description);
        request.setTypeId(typeId);
        request.setLatitude(latitude);
        request.setLongitude(longitude);
        request.setImage(image);
        request.setScheduledDate(scheduledDate);
        request.setPrivateActivity(resolveOptionalPrivacy(privateActivity, isPrivate));
        return ResponseEntity.ok(activityService.updateActivity(principal.getName(), id, request));
    }

    @Operation(summary = "Concluir atividade", description = "Marca uma atividade como concluída.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Atividade concluída"),
        @ApiResponse(responseCode = "403", description = "Apenas o criador pode concluir"),
        @ApiResponse(responseCode = "404", description = "Atividade não encontrada"),
        @ApiResponse(responseCode = "409", description = "Atividade já concluída")
    })
    @PutMapping("/{id}/conclude")
    public ResponseEntity<Map<String, String>> conclude(Principal principal, @PathVariable UUID id) {
        activityService.concludeActivity(principal.getName(), id);
        return ResponseEntity.ok(Map.of("message", "Atividade conclu\u00edda com sucesso."));
    }

    @Operation(summary = "Aprovar participante", description = "Aprova ou nega solicitação de participação.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Solicitação atualizada"),
        @ApiResponse(responseCode = "403", description = "Apenas o criador pode aprovar"),
        @ApiResponse(responseCode = "404", description = "Atividade ou participante não encontrado")
    })
    @PutMapping("/{id}/approve")
    public ResponseEntity<Map<String, String>> approve(
        Principal principal,
        @PathVariable UUID id,
        @Valid @RequestBody ApproveParticipantRequest request
    ) {
        return ResponseEntity.ok(Map.of("message", activityService.approveParticipant(principal.getName(), id, request)));
    }

    @Operation(summary = "Check-in", description = "Confirma presença usando o código da atividade.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Presença confirmada"),
        @ApiResponse(responseCode = "400", description = "Código incorreto"),
        @ApiResponse(responseCode = "403", description = "Check-in proibido"),
        @ApiResponse(responseCode = "404", description = "Atividade não encontrada"),
        @ApiResponse(responseCode = "409", description = "Check-in já realizado")
    })
    @PutMapping("/{id}/check-in")
    public ResponseEntity<Map<String, String>> checkIn(
        Principal principal,
        @PathVariable UUID id,
        @Valid @RequestBody CheckInRequest request
    ) {
        activityService.checkIn(principal.getName(), id, request);
        return ResponseEntity.ok(Map.of("message", "Participa\u00e7\u00e3o confirmada com sucesso."));
    }

    @Operation(summary = "Cancelar inscrição", description = "Remove a inscrição do usuário em uma atividade.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Inscrição cancelada"),
        @ApiResponse(responseCode = "400", description = "Não inscrito ou presença já confirmada"),
        @ApiResponse(responseCode = "404", description = "Atividade não encontrada")
    })
    @DeleteMapping("/{id}/unsubscribe")
    public ResponseEntity<Map<String, String>> unsubscribe(Principal principal, @PathVariable UUID id) {
        activityService.unsubscribe(principal.getName(), id);
        return ResponseEntity.ok(Map.of("message", "Participa\u00e7\u00e3o cancelada com sucesso."));
    }

    @Operation(summary = "Excluir atividade", description = "Realiza soft delete de uma atividade.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Atividade excluída"),
        @ApiResponse(responseCode = "403", description = "Apenas o criador pode excluir"),
        @ApiResponse(responseCode = "404", description = "Atividade não encontrada")
    })
    @DeleteMapping("/{id}/delete")
    public ResponseEntity<Map<String, String>> deleteActivity(Principal principal, @PathVariable UUID id) {
        activityService.deleteActivity(principal.getName(), id);
        return ResponseEntity.ok(Map.of("message", "Atividade exclu\u00edda com sucesso."));
    }

    private Boolean resolvePrivacy(Boolean privateActivity, Boolean isPrivate) {
        Boolean resolved = resolveOptionalPrivacy(privateActivity, isPrivate);
        return resolved != null ? resolved : Boolean.FALSE;
    }

    private Boolean resolveOptionalPrivacy(Boolean privateActivity, Boolean isPrivate) {
        return isPrivate != null ? isPrivate : privateActivity;
    }
}

