package br.com.sysmap.api.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import br.com.sysmap.api.dto.request.CheckInRequest;
import br.com.sysmap.api.dto.response.ActivityPageResponse;
import br.com.sysmap.api.dto.response.ActivityResponse;
import br.com.sysmap.api.dto.response.SubscribeResponse;
import br.com.sysmap.api.security.JwtAuthenticationFilter;
import br.com.sysmap.api.service.ActivityService;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(ActivityController.class)
@AutoConfigureMockMvc(addFilters = false)
class ActivityControllerTest {

    private static final String EMAIL = "ada@example.com";

    @Autowired
    private MockMvc mockMvc;
    private final ObjectMapper objectMapper = new ObjectMapper();
    @MockitoBean
    private ActivityService activityService;
    @MockitoBean
    private JwtAuthenticationFilter jwtAuthenticationFilter;

    @Test
    void listActivities_returns200_withPagedStructure() throws Exception {
        when(activityService.listActivities(eq(EMAIL), eq(1), eq(10), any(), eq("createdAt"), eq("desc")))
            .thenReturn(new ActivityPageResponse(1, 10, 1, 1, null, null, List.of(activityResponse())));

        mockMvc.perform(get("/activities").principal(() -> EMAIL))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.page").value(1))
            .andExpect(jsonPath("$.activities[0].title").value("Workshop"));
    }

    @Test
    void createActivity_returns201() throws Exception {
        MockMultipartFile image = new MockMultipartFile("image", "image.png", "image/png", new byte[] {1});
        when(activityService.createActivity(eq(EMAIL), any())).thenReturn(activityResponse());

        mockMvc.perform(multipart("/activities/new")
                .file(image)
                .param("title", "Workshop")
                .param("description", "Descricao")
                .param("typeId", UUID.randomUUID().toString())
                .param("latitude", "1.0")
                .param("longitude", "2.0")
                .param("scheduledDate", "2026-06-01T19:00:00")
                .param("private", "false")
                .principal(() -> EMAIL))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.title").value("Workshop"));
    }

    @Test
    void subscribe_returns200() throws Exception {
        UUID activityId = UUID.randomUUID();
        when(activityService.subscribe(EMAIL, activityId))
            .thenReturn(new SubscribeResponse(UUID.randomUUID(), "APPROVED", null, activityId, UUID.randomUUID()));

        mockMvc.perform(post("/activities/{id}/subscribe", activityId).principal(() -> EMAIL))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.subscriptionStatus").value("APPROVED"));
    }

    @Test
    void checkIn_returns200() throws Exception {
        UUID activityId = UUID.randomUUID();
        doNothing().when(activityService).checkIn(eq(EMAIL), eq(activityId), any());

        mockMvc.perform(put("/activities/{id}/check-in", activityId)
                .principal(() -> EMAIL)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new CheckInRequest("ABC123"))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.message").value("Participa\u00e7\u00e3o confirmada com sucesso."));
    }

    @Test
    void unsubscribe_returns200() throws Exception {
        UUID activityId = UUID.randomUUID();

        mockMvc.perform(delete("/activities/{id}/unsubscribe", activityId).principal(() -> EMAIL))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.message").value("Participa\u00e7\u00e3o cancelada com sucesso."));
    }

    @Test
    void conclude_returns200() throws Exception {
        UUID activityId = UUID.randomUUID();

        mockMvc.perform(put("/activities/{id}/conclude", activityId).principal(() -> EMAIL))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.message").value("Atividade conclu\u00edda com sucesso."));
    }

    @Test
    void deleteActivity_returns200() throws Exception {
        UUID activityId = UUID.randomUUID();

        mockMvc.perform(delete("/activities/{id}/delete", activityId).principal(() -> EMAIL))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.message").value("Atividade exclu\u00edda com sucesso."));
    }

    private ActivityResponse activityResponse() {
        return new ActivityResponse(
            UUID.randomUUID(),
            "Workshop",
            "Descricao",
            "Tecnologia",
            "http://image",
            null,
            0L,
            new ActivityResponse.AddressResponse(1.0, 2.0),
            LocalDateTime.of(2026, 6, 1, 19, 0),
            LocalDateTime.now(),
            null,
            false,
            null,
            null
        );
    }
}

