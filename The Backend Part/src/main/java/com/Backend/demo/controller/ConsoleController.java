package com.Backend.demo.controller;

import com.Backend.demo.service.DockerContainerService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/console")
@CrossOrigin(origins = "http://localhost:5173")
public class ConsoleController {

    private final DockerContainerService dockerService;

    public ConsoleController(DockerContainerService dockerService) {
        this.dockerService = dockerService;
    }

    @PostMapping
    public Map<String, String> handleCommand(@RequestBody Map<String, String> body) {
        String command = body.get("command");
        String output = dockerService.executeCommand(command);
        return Map.of("output", output);
    }
}
