package br.com.sysmap.api.controller;

import br.com.sysmap.api.dto.request.LoginRequest;
import br.com.sysmap.api.dto.request.RegisterRequest;
import br.com.sysmap.api.dto.response.AuthResponse;
import br.com.sysmap.api.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
@Tag(name = "Autenticação")
public class AuthController {

    private final AuthService authService;

    @Operation(summary = "Registrar usuário", description = "Cria uma nova conta de usuário.")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Usuário criado"),
        @ApiResponse(responseCode = "400", description = "Campos inválidos"),
        @ApiResponse(responseCode = "409", description = "E-mail ou CPF duplicado"),
        @ApiResponse(responseCode = "500", description = "Erro inesperado")
    })
    @PostMapping("/register")
    public ResponseEntity<Map<String, String>> register(@Valid @RequestBody RegisterRequest request) {
        authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("message", "Usuário criado com sucesso."));
    }

    @Operation(summary = "Autenticar usuário", description = "Valida credenciais e retorna um token JWT.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Login realizado"),
        @ApiResponse(responseCode = "400", description = "Campos inválidos"),
        @ApiResponse(responseCode = "401", description = "Senha incorreta"),
        @ApiResponse(responseCode = "403", description = "Conta desativada"),
        @ApiResponse(responseCode = "404", description = "Usuário não encontrado"),
        @ApiResponse(responseCode = "500", description = "Erro inesperado")
    })
    @PostMapping("/sign-in")
    public ResponseEntity<AuthResponse> signIn(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.signIn(request));
    }
}

