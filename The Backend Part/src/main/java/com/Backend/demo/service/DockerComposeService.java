package com.Backend.demo.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.io.*;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DockerComposeService {

    @Value("${upload.directory}")
    private String uploadDir;

//    public ResponseEntity<?> executeDockerComposeCommand(String filename, String command) {
//        try {
//            Path filePath = Paths.get(uploadDir, filename);
//            File file = filePath.toFile();
//
//            // Check if the Docker Compose file exists
//            if (!file.exists()) {
//                return ResponseEntity.status(404).body("Compose file not found: " + filename);
//            }
//
//            String fullCommand = "docker-compose -f " + filePath + " " + command;
//            Process process = Runtime.getRuntime().exec(fullCommand);
//
//            //  wait for the command to complete
//            int exitCode = process.waitFor();
//            if (exitCode == 0) {
//                return ResponseEntity.ok(Map.of("message", "Docker Compose " + command + " executed successfully!"));
//            } else {
//                String error = new String(process.getErrorStream().readAllBytes());
//                return ResponseEntity.status(500).body(Map.of("error", error));
//            }
//        } catch (IOException | InterruptedException e) {
//            e.printStackTrace();
//            return ResponseEntity.status(500).body("Failed to execute docker-compose command: " + e.getMessage());
//        }
//    }

    public ResponseEntity<?> executeDockerComposeCommand(String filename, String command) {
        try {
            String filePath = "C:\\tmp\\uploads\\" + filename;
            List<String> cmd = new ArrayList<>();
            cmd.add("docker-compose");
            cmd.add("-f");
            cmd.add(filePath);
            for (String part : command.split(" ")) {
                cmd.add(part);
            }

            ProcessBuilder builder = new ProcessBuilder(cmd);
            builder.redirectErrorStream(true);
            Process process = builder.start();

            // Start reading output in a separate thread
            BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()));
            StringBuilder output = new StringBuilder();
            new Thread(() -> {
                String line;
                try {
                    while ((line = reader.readLine()) != null) {
                        output.append(line).append("\n");
                    }
                } catch (IOException e) {
                    output.append("Error reading output: ").append(e.getMessage());
                }
            }).start();

            // Wait max 30 seconds for docker-compose to finish
            boolean finished = process.waitFor(30, java.util.concurrent.TimeUnit.SECONDS);
            if (!finished) {
                process.destroy();
                return ResponseEntity.status(504).body(Map.of(
                        "message", "Docker command timeout after 30 seconds",
                        "output", output.toString()
                ));
            }

            return ResponseEntity.ok(Map.of(
                    "message", "Command executed",
                    "output", output.toString()
            ));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of(
                    "error", e.getMessage()
            ));
        }
    }


//    public ResponseEntity<?> executeDockerComposeCommand(String filename, String command) {
//        try {
//            Path filePath = Paths.get(uploadDir, filename);
//            File file = filePath.toFile();
//
//            if (!file.exists()) {
//                return ResponseEntity.status(404).body("Compose file not found: " + filename);
//            }
//
//            String fullCommand = "docker-compose -f " + filePath + " up -d";
//            Process process = Runtime.getRuntime().exec(new String[]{"sh", "-c", fullCommand});
//
//
//            // Read output and error streams asynchronously
//            String output = readStream(process.getInputStream());
//            String error = readStream(process.getErrorStream());
//
//            int exitCode = process.waitFor();
//
//            if (exitCode == 0) {
//                return ResponseEntity.ok(Map.of(
//                        "message", "Docker Compose " + command + " executed successfully!",
//                        "output", output
//                ));
//            } else {
//                return ResponseEntity.status(500).body(Map.of(
//                        "error", error.isEmpty() ? "Unknown error occurred" : error
//                ));
//            }
//
//        } catch (IOException | InterruptedException e) {
//            e.printStackTrace();
//            return ResponseEntity.status(500).body("Failed to execute docker-compose command: " + e.getMessage());
//        }
//    }
//
//    private String readStream(InputStream stream) throws IOException {
//        return new BufferedReader(new InputStreamReader(stream))
//                .lines()
//                .collect(Collectors.joining("\n"));
//    }

}
