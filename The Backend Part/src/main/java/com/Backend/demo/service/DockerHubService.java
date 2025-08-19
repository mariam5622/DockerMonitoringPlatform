package com.Backend.demo.service;

import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.Map;

@Service
public class DockerHubService {

    private final WebClient webClient;

    public DockerHubService(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder.baseUrl("https://hub.docker.com/v2").build();
    }

    public Mono<String> searchRepositories(String query) {
        return webClient.get()
                .uri(uriBuilder -> uriBuilder.path("/search/repositories/").queryParam("query", query).build())
                .retrieve()
                .bodyToMono(String.class);
    }

    public Mono<String> login(String username, String password) {
        return webClient.post()
                .uri("/users/login/")
                .bodyValue(Map.of("username", username, "password", password))
                .retrieve()
                .bodyToMono(String.class);
    }


    public String pullImage(String imageName) {
        try {
            ProcessBuilder builder = new ProcessBuilder("docker", "pull", imageName);
            builder.redirectErrorStream(true);
            Process process = builder.start();

            BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()));
            StringBuilder output = new StringBuilder();

            String line;
            while ((line = reader.readLine()) != null) {
                output.append(line).append("\n");
            }

            process.waitFor();

            return output.toString();
        } catch (Exception e) {
            return "Error pulling image: " + e.getMessage();
        }
    }
}
