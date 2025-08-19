package com.Backend.demo.controller;



import com.Backend.demo.service.DockerHubService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/api/dockerhub")
@CrossOrigin(origins = "http://localhost:5174")

public class DockerHubController {

    private final DockerHubService dockerHubService;

    public DockerHubController(DockerHubService dockerHubService) {
        this.dockerHubService = dockerHubService;
    }

    @GetMapping("/search")
    public Mono<String> searchRepositories(@RequestParam String query) {
        return dockerHubService.searchRepositories(query);
    }

    @PostMapping("/login")
    public Mono<String> login(@RequestParam String username, @RequestParam String password) {
        return dockerHubService.login(username, password);
    }


    @PostMapping("/pull")
    public ResponseEntity<String> pullDockerImage(@RequestParam String imageName) {
        String result = dockerHubService.pullImage(imageName);
        return ResponseEntity.ok(result);
    }
}
