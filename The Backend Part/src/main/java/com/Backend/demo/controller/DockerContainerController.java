package com.Backend.demo.controller;
import com.github.dockerjava.api.command.InspectContainerResponse;
import org.springframework.web.bind.annotation.*;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

import com.Backend.demo.service.DockerContainerService;
import com.github.dockerjava.api.model.Container;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/docker")
@CrossOrigin(origins = "http://localhost:5173")
public class DockerContainerController {

    @Autowired
    private DockerContainerService dockerContainerService;


@GetMapping("/files/{containerId}")
public ResponseEntity<String> listContainerFiles(
        @PathVariable String containerId,
        @RequestParam(defaultValue = "/") String path) {

    try {
        String result = dockerContainerService.listFilesInContainer(containerId, path);
        return ResponseEntity.ok(result);
    } catch (Exception e) {
        return ResponseEntity.status(500).body("Error when listing files: " + e.getMessage());
    }
}


    @GetMapping
    public ResponseEntity<List<Container>> getAllContainers() {
        return new ResponseEntity<>(dockerContainerService.listContainers(), HttpStatus.OK);
    }

    @GetMapping("/details")
    public ResponseEntity<?> getAllContainersDetailed() {
        return dockerContainerService.getContainerDetails();
    }



    @GetMapping("/details/{containerId}")
    public ResponseEntity<?> getContainerDetails(@PathVariable String containerId) {
        return dockerContainerService.getContainerDetailsById(containerId);
    }
    @GetMapping("/{id}/status")
    public ResponseEntity<Map<String, String>> getContainerStatus(@PathVariable String id) {
        String status = dockerContainerService.getContainerStatus(id);
        Map<String, String> response = new HashMap<>();
        response.put("status", status);
        return ResponseEntity.ok(response);
    }



    @PostMapping("/start")
    public ResponseEntity<String> startContainer(@RequestBody Map<String, String> request) {
        String containerId = request.get("containerId");

        try {
            dockerContainerService.startContainer(containerId);
            return ResponseEntity.ok("Container " + containerId + " started successfully.");
        } catch (IOException | InterruptedException e) {
            return ResponseEntity.status(500).body("Error starting container: " + e.getMessage());
        }
    }


    @DeleteMapping("/delete/{containerId}")
    public String deleteContainer(@PathVariable String containerId) {
       return dockerContainerService.deleteContainerById(containerId);
    }

    @PostMapping("/restart")
    public ResponseEntity<String> restartContainer(@RequestBody Map<String, String> request) {
        String containerId = request.get("containerId");

        if (containerId == null || containerId.isEmpty()) {
            return ResponseEntity.badRequest().body("containerId must be provided.");
        }

        try {
            String result = dockerContainerService.restartContainer(containerId);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(" Error restarting container: " + e.getMessage());
        }
    }



    @PostMapping("/stop")
    public ResponseEntity<String> stopContainer(@RequestBody Map<String, String> request) {
        String containerId = request.get("containerId");

        if (containerId == null || containerId.isEmpty()) {
            return ResponseEntity.badRequest().body("Missing containerId in request.");
        }

        boolean stopped = dockerContainerService.stopContainer(containerId);
        if (stopped) {
            return ResponseEntity.ok("Container " + containerId + " stopped successfully.");
        } else {
            return ResponseEntity.status(500).body("Failed to stop container " + containerId);
        }
    }
@PostMapping("/start/id/{imageId}")
public String startContainerById(
        @PathVariable String imageId,
        @RequestParam(defaultValue = "80") int exposedPort,   // Default container port: 80
        @RequestParam(defaultValue = "-1") int hostPort       // Default: auto-assign a free port
) {
    return dockerContainerService.createAndStartContainerByIdOne(imageId, exposedPort, hostPort);
}




    @PostMapping("/snapshot")
    public ResponseEntity<String> snapshotContainer(@RequestBody Map<String, String> request) {
        String containerId = request.get("containerId");
        String snapshotName = request.get("snapshotName");

        if (containerId == null || containerId.isEmpty()) {
            return ResponseEntity.badRequest().body(" containerId is required.");
        }

        if (snapshotName == null || snapshotName.isEmpty()) {
            snapshotName = "snapshot-" + containerId.substring(0, 12);
        }

        try {
            ProcessBuilder processBuilder = new ProcessBuilder("docker", "commit", containerId, snapshotName);
            Process process = processBuilder.start();

            int exitCode = process.waitFor();
            if (exitCode == 0) {
                return ResponseEntity.ok("✅ Snapshot created successfully: " + snapshotName);
            } else {
                BufferedReader reader = new BufferedReader(new InputStreamReader(process.getErrorStream()));
                StringBuilder errorOutput = new StringBuilder();
                String line;
                while ((line = reader.readLine()) != null) {
                    errorOutput.append(line).append("\n");
                }
                return ResponseEntity.status(500).body("Failed to create snapshot:\n" + errorOutput.toString());
            }
        } catch (IOException | InterruptedException e) {
            return ResponseEntity.status(500).body(" Error creating snapshot: " + e.getMessage());
        }
    }



    // endpoint for cloning a running container

    @PostMapping("/clone")
    public ResponseEntity<String> cloneContainer(@RequestBody Map<String, String> request) {
        String containerId = request.get("containerId");
        if (containerId == null || containerId.isEmpty()) {
            return ResponseEntity.badRequest().body(" containerId is required.");
        }

        String result = dockerContainerService.cloneRunningContainer(containerId);
        return ResponseEntity.ok(result);
    }
    @GetMapping("/inspect/{id}")
    public ResponseEntity<?> inspectContainer(@PathVariable("id") String id) {
        try {
            InspectContainerResponse response = dockerContainerService.inspectContainer(id);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Erreur d'inspection");
        }
    }

}
