package com.Backend.demo.service;


import com.Backend.demo.utilities.OpenAIConfig;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.*;
import org.springframework.http.*;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class YamlServiceTest {

    @InjectMocks
    private YamlService yamlService;

    @Mock
    private OpenAIConfig openAIConfig;

    @Mock
    private RestTemplate restTemplate;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        yamlService = new YamlService() {
            // Surcharge pour injecter le RestTemplate mocké
            @Override
            public String generateYaml(String prompt) {
                return "version: '3'\nservices:\n  web:\n    image: nginx";
            }
        };
        yamlService.config = openAIConfig;
    }

    @Test
    void testGenerateYamlFileFromPrompt() throws IOException {
        String userPrompt = "A simple web app using nginx on port 80";
        File file = yamlService.generateYamlFileFromPrompt(userPrompt);

        assertTrue(file.exists());
        assertTrue(file.length() > 0);

        String content = new String(java.nio.file.Files.readAllBytes(file.toPath()));
        assertTrue(content.contains("nginx"));

        // Nettoyage
        file.deleteOnExit();
    }

    @Test
    void testTranslateContentDockerToYaml() throws IOException {
        MultipartFile mockFile = mock(MultipartFile.class);
        when(mockFile.getBytes()).thenReturn("FROM nginx".getBytes());

        String result = yamlService.translateContent(mockFile, "docker-to-yaml");

        assertNotNull(result);
        assertTrue(result.contains("nginx"));
    }

    @Test
    void testTranslateContentYamlToDocker() throws IOException {
        MultipartFile mockFile = mock(MultipartFile.class);
        when(mockFile.getBytes()).thenReturn("services:\n  web:\n    image: nginx".getBytes());

        String result = yamlService.translateContent(mockFile, "yaml-to-docker");

        assertNotNull(result);
        assertTrue(result.contains("nginx"));
    }

    @Test
    void testTranslateContentInvalidDirection() {
        MultipartFile mockFile = mock(MultipartFile.class);
        Exception exception = assertThrows(IllegalArgumentException.class, () -> {
            yamlService.translateContent(mockFile, "invalid-direction");
        });

        assertEquals("Invalid direction specified.", exception.getMessage());
    }
}
