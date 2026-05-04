package br.com.sysmap.api.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import br.com.sysmap.api.dto.request.LoginRequest;
import br.com.sysmap.api.dto.request.RegisterRequest;
import br.com.sysmap.api.dto.response.AuthResponse;
import br.com.sysmap.api.exception.ConflictException;
import br.com.sysmap.api.exception.ForbiddenException;
import br.com.sysmap.api.exception.NotFoundException;
import br.com.sysmap.api.exception.UnauthorizedException;
import br.com.sysmap.api.security.JwtAuthenticationFilter;
import br.com.sysmap.api.service.AuthService;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(AuthController.class)
@AutoConfigureMockMvc(addFilters = false)
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;
    private final ObjectMapper objectMapper = new ObjectMapper();
    @MockitoBean
    private AuthService authService;
    @MockitoBean
    private JwtAuthenticationFilter jwtAuthenticationFilter;

    @Test
    void register_returns201_whenValidData() throws Exception {
        RegisterRequest request = new RegisterRequest("Ada", "ada@example.com", "123", "secret");

        mockMvc.perform(post("/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.message").value("Usuário criado com sucesso."));
    }

    @Test
    void register_returns400_whenMissingFields() throws Exception {
        mockMvc.perform(post("/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{}"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error").value("Informe os campos obrigatórios corretamente."));
    }

    @Test
    void register_returns409_whenDuplicatedEmail() throws Exception {
        doThrow(new ConflictException("O e-mail ou CPF informado já pertence a outro usuário."))
            .when(authService).register(any());

        mockMvc.perform(post("/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new RegisterRequest("Ada", "ada@example.com", "123", "secret"))))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.error").value("O e-mail ou CPF informado já pertence a outro usuário."));
    }

    @Test
    void signIn_returns200_whenCredentialsCorrect() throws Exception {
        AuthResponse response = new AuthResponse("token", UUID.randomUUID(), "Ada", "ada@example.com", "123", "avatar", 0, 1, List.of());
        when(authService.signIn(any())).thenReturn(response);

        mockMvc.perform(post("/auth/sign-in")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new LoginRequest("ada@example.com", "secret"))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.token").value("token"));
    }

    @Test
    void signIn_returns404_whenEmailNotFound() throws Exception {
        doThrow(new NotFoundException("Usuário não encontrado.")).when(authService).signIn(any());

        mockMvc.perform(post("/auth/sign-in")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new LoginRequest("ada@example.com", "secret"))))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.error").value("Usuário não encontrado."));
    }

    @Test
    void signIn_returns401_whenWrongPassword() throws Exception {
        doThrow(new UnauthorizedException("Senha incorreta.")).when(authService).signIn(any());

        mockMvc.perform(post("/auth/sign-in")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new LoginRequest("ada@example.com", "wrong"))))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.error").value("Senha incorreta."));
    }

    @Test
    void signIn_returns403_whenAccountDeactivated() throws Exception {
        doThrow(new ForbiddenException("Esta conta foi desativada e não pode ser utilizada.")).when(authService).signIn(any());

        mockMvc.perform(post("/auth/sign-in")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new LoginRequest("ada@example.com", "secret"))))
            .andExpect(status().isForbidden())
            .andExpect(jsonPath("$.error").value("Esta conta foi desativada e não pode ser utilizada."));
    }
}

