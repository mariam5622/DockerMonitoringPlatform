package com.Backend.demo.controller;

import com.Backend.demo.service.DockerComposeService;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.*;
import java.nio.file.*;
import java.util.*;

@RestController
@RequestMapping("/api/docker-compose")
@CrossOrigin(origins = "http://localhost:5174")
public class DockerComposeController {

    @Value("${upload.directory}")
    private String uploadDir;



    @Autowired
    DockerComposeService dockerComposeService;

    // Ensure upload directory exists on startup
    @PostConstruct
    public void initUploadDir() {
        try {
            Path path = Paths.get(uploadDir);
            if (!Files.exists(path)) {
                Files.createDirectories(path);
            }
        } catch (IOException e) {
            e.printStackTrace();
            throw new RuntimeException("Failed to create upload directory: " + uploadDir);
        }
    }

    // Upload Docker Compose file
    @PostMapping("/upload")
    public ResponseEntity<?> uploadComposeFile(@RequestParam("file") MultipartFile file) {
        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body("File is empty!");
            }

            // Define upload path and copy file
            Path path = Paths.get(uploadDir, file.getOriginalFilename());
            Files.copy(file.getInputStream(), path, StandardCopyOption.REPLACE_EXISTING);

            return ResponseEntity.ok(Map.of("message", "File uploaded successfully", "filename", file.getOriginalFilename()));
        } catch (IOException e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Upload failed: " + e.getMessage());
        }
    }

    // Start Docker Compose
//    @PostMapping("/start")
//    public ResponseEntity<?> startCompose(@RequestParam String filename) {
//        return dockerComposeService.executeDockerComposeCommand(filename, "up -d");
//    }

    @PostMapping("/start")
    public ResponseEntity<?> startCompose(@RequestParam String filename) {
        new Thread(() -> dockerComposeService.executeDockerComposeCommand(filename, "up -d")).start();
        return ResponseEntity.ok(Map.of("message", "Starting docker-compose... Logs will appear soon."));
    }


    // Stop Docker Compose
    @PostMapping("/stop")
    public ResponseEntity<?> stopCompose(@RequestParam String filename) {
        return dockerComposeService.executeDockerComposeCommand(filename, "down");
    }

    // List running Docker services
    @GetMapping("/services")
    public ResponseEntity<?> listRunningServices() {
        try {
            Process process = Runtime.getRuntime().exec("docker ps");
            String output = new String(process.getInputStream().readAllBytes());
            return ResponseEntity.ok(Map.of("services", output));
        } catch (IOException e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Failed to list services: " + e.getMessage());
        }
    }



}
