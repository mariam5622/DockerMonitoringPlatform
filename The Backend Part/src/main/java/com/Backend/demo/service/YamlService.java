package com.Backend.demo.service;



import com.Backend.demo.utilities.OpenAIConfig;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.FileWriter;
import java.io.IOException;
import java.util.*;

@Service
public class YamlService {

    private final String OPENAI_URL = "https://api.openai.com/v1/chat/completions";

    @Autowired
    OpenAIConfig config;

    public String generateYaml(String prompt) {
        RestTemplate restTemplate = new RestTemplate();

        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(config.getApiKey());
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> message = new HashMap<>();
        message.put("role", "user");
        message.put("content", prompt);

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("model", "gpt-3.5-turbo");
        requestBody.put("messages", List.of(message));
        requestBody.put("temperature", 0.2);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        ResponseEntity<Map> response = restTemplate.exchange(
                OPENAI_URL,
                HttpMethod.POST,
                entity,
                Map.class
        );

        if (response.getStatusCode() == HttpStatus.OK) {
            Map choices = ((List<Map>) response.getBody().get("choices")).get(0);
            Map messageResp = (Map) choices.get("message");
            return messageResp.get("content").toString();
        } else {
            throw new RuntimeException("Échec appel OpenAI: " + response.getStatusCode());
        }
    }

    public File generateYamlFileFromPrompt(String userInput) throws IOException {
        String prompt = """
        Generate a valid docker-compose.yaml file based ONLY on the user description below.
        The YAML must include services, image names, ports, volumes, and environment variables as needed.
        Output ONLY the YAML file content, without any explanations or extra text.

        Description:
        """ + userInput;

        String yamlContent = generateYaml(prompt);

        File file = File.createTempFile("generated-", ".yaml");
        try (FileWriter writer = new FileWriter(file)) {
            writer.write(yamlContent);
        }

        return file;
    }
    public String translateContent(MultipartFile file, String direction) throws IOException {
        String content = new String(file.getBytes());

        String prompt;
        if ("docker-to-yaml".equalsIgnoreCase(direction)) {
            prompt = "Convert the following Dockerfile to a YAML:\n" + content;
        } else if ("yaml-to-docker".equalsIgnoreCase(direction)) {
            prompt = "Convert the following YAML to a Dockerfile:\n" + content;
        } else {
            throw new IllegalArgumentException("Invalid direction specified.");
        }

        return generateYaml(prompt);
    }


}
