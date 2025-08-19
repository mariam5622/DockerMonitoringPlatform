package com.Backend.demo.service;

import org.springframework.stereotype.Service;



import org.springframework.stereotype.Service;
import java.io.BufferedReader;
import java.io.InputStreamReader;

@Service
public class DockerSnapshotService {

    public String createSnapshot(String containerId, String snapshotName) throws Exception {
        String command = "docker commit " + containerId + " " + snapshotName;
        return executeCommand(command);
    }

    public String restoreFromSnapshot(String imageName, String newContainerName) throws Exception {
        String command = "docker run -d --name " + newContainerName + " " + imageName;
        return executeCommand(command);
    }

    private String executeCommand(String command) throws Exception {
        ProcessBuilder builder = new ProcessBuilder("cmd.exe", "/c", command);
        builder.redirectErrorStream(true);
        Process process = builder.start();
        StringBuilder output = new StringBuilder();
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()))) {
            String line;
            while ((line = reader.readLine()) != null) {
                output.append(line).append("\n");
            }
        }
        int exitCode = process.waitFor();
        if (exitCode != 0) {
            throw new RuntimeException("Command failed with code " + exitCode + ": " + output);
        }
        return output.toString();
    }
}
