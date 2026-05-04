package br.com.sysmap.api.controller;

import br.com.sysmap.api.dto.request.UpdateUserRequest;
import br.com.sysmap.api.dto.response.PreferencesResponse;
import br.com.sysmap.api.dto.response.UserResponse;
import br.com.sysmap.api.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.security.Principal;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/user")
@RequiredArgsConstructor
@Tag(name = "Usuários")
@SecurityRequirement(name = "bearerAuth")
public class UserController {

    private final UserService userService;

    @Operation(summary = "Dados do usuário", description = "Retorna os dados completos do usuário autenticado.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Dados retornados"),
        @ApiResponse(responseCode = "401", description = "Autenticação necessária"),
        @ApiResponse(responseCode = "403", description = "Conta desativada")
    })
    @GetMapping
    public ResponseEntity<UserResponse> getUser(Principal principal) {
        return ResponseEntity.ok(userService.getCurrentUser(principal.getName()));
    }

    @Operation(
        operationId = "getUserPreferences",
        summary = "Buscar preferências do usuário",
        description = "Endpoint para buscar as preferências do usuário logado."
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Preferências retornadas"),
        @ApiResponse(responseCode = "401", description = "Autenticação necessária"),
        @ApiResponse(responseCode = "403", description = "Conta desativada")
    })
    @GetMapping("/preferences")
    public ResponseEntity<List<PreferencesResponse>> getPreferences(Principal principal) {
        return ResponseEntity.ok(userService.getPreferences(principal.getName()));
    }

    @Operation(
        operationId = "updateUserPreferences",
        summary = "Definir preferências do usuário",
        description = "Endpoint para definir as preferências do usuário logado."
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Preferências atualizadas"),
        @ApiResponse(responseCode = "400", description = "IDs inválidos"),
        @ApiResponse(responseCode = "401", description = "Autenticação necessária")
    })
    @PostMapping("/preferences/define")
    public ResponseEntity<Map<String, String>> definePreferences(
        Principal principal,
        @RequestBody List<UUID> typeIds
    ) {
        userService.definePreferences(principal.getName(), typeIds);
        return ResponseEntity.ok(Map.of("message", "Preferências atualizadas com sucesso."));
    }

    @Operation(summary = "Atualizar avatar", description = "Faz upload do avatar para o LocalStack S3.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Avatar atualizado"),
        @ApiResponse(responseCode = "400", description = "Imagem inválida"),
        @ApiResponse(responseCode = "401", description = "Autenticação necessária")
    })
    @PutMapping(value = "/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, String>> updateAvatar(
        Principal principal,
        @RequestPart("avatar") MultipartFile avatar
    ) {
        return ResponseEntity.ok(Map.of("avatar", userService.updateAvatar(principal.getName(), avatar)));
    }

    @Operation(summary = "Atualizar usuário", description = "Atualiza nome, e-mail e senha do usuário autenticado.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Usuário atualizado"),
        @ApiResponse(responseCode = "409", description = "E-mail duplicado"),
        @ApiResponse(responseCode = "401", description = "Autenticação necessária")
    })
    @PutMapping("/update")
    public ResponseEntity<UserResponse> updateUser(
        Principal principal,
        @Valid @RequestBody UpdateUserRequest request
    ) {
        return ResponseEntity.ok(userService.updateUser(principal.getName(), request));
    }

    @Operation(summary = "Desativar conta", description = "Realiza soft delete da conta do usuário.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Conta desativada"),
        @ApiResponse(responseCode = "401", description = "Autenticação necessária")
    })
    @DeleteMapping("/deactivate")
    public ResponseEntity<Map<String, String>> deactivate(Principal principal) {
        userService.deactivate(principal.getName());
        return ResponseEntity.ok(Map.of("message", "Conta desativada com sucesso."));
    }
}

