package br.com.sysmap.api.config;

import io.swagger.v3.core.util.Json;
import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import java.io.IOException;
import java.io.InputStream;
import java.util.List;
import org.springdoc.core.customizers.OpenApiCustomizer;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;

@Configuration
public class OpenApiContractConfig {

    @Bean
    public OpenApiCustomizer sysmapOfficialContractCustomizer(
        @Value("${server.port:8080}") String serverPort
    ) {
        return openApi -> {
            OpenAPI official = loadOfficialContract();

            openApi.setOpenapi(official.getOpenapi());
            openApi.setInfo(new Info()
                .title(official.getInfo().getTitle())
                .version(official.getInfo().getVersion()));
            openApi.setServers(List.of(new Server()
                .url("http://localhost:" + serverPort)
                .description("Generated server url")));
            openApi.setPaths(official.getPaths());
            openApi.setComponents(official.getComponents());

            ensureBearerAuth(openApi);
        };
    }

    private OpenAPI loadOfficialContract() {
        ClassPathResource resource = new ClassPathResource("openapi/sysmap-official-openapi.json");
        try (InputStream inputStream = resource.getInputStream()) {
            return Json.mapper().readValue(inputStream, OpenAPI.class);
        } catch (IOException exception) {
            throw new IllegalStateException("Nao foi possivel carregar o contrato OpenAPI oficial.", exception);
        }
    }

    private void ensureBearerAuth(OpenAPI openApi) {
        Components components = openApi.getComponents();
        if (components == null) {
            components = new Components();
            openApi.setComponents(components);
        }
        components.addSecuritySchemes("bearerAuth", new SecurityScheme()
            .type(SecurityScheme.Type.HTTP)
            .scheme("bearer")
            .bearerFormat("JWT")
            .description("Insira o token JWT obtido no endpoint /auth/sign-in"));
        openApi.setSecurity(List.of(new SecurityRequirement().addList("bearerAuth")));
    }
}

