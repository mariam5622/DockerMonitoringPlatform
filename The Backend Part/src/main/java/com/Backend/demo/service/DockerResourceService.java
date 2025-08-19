package com.Backend.demo.service;

import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.HashMap;
import java.util.Map;
@Service
public class DockerResourceService {


    public Map<String, String> getContainerStats(String containerId) {
        Map<String, String> containerStats = new HashMap<>();
        boolean isWindows = System.getProperty("os.name").toLowerCase().contains("win");

        try {
            Process checkProcess = new ProcessBuilder("docker", "ps", "-q", "-f", "id=" + containerId).start();
            BufferedReader checkReader = new BufferedReader(new InputStreamReader(checkProcess.getInputStream()));
            String checkLine = checkReader.readLine();

            if (checkLine == null || checkLine.isEmpty()) {
                containerStats.put("error", "Container not found or not running");
                return containerStats;
            }

            Process process = isWindows
                    ? new ProcessBuilder("cmd", "/c", "docker stats " + containerId + " --no-stream").start()
                    : new ProcessBuilder("sh", "-c", "docker stats " + containerId + " --no-stream").start();

            BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()));
            String headerLine = reader.readLine();
            String statsLine = reader.readLine();

            if (statsLine != null) {
                String[] details = statsLine.split(" +");

                if (details.length >= 14) {
                    containerStats.put("name", details[1]);
                    containerStats.put("cpu", details[2]);
                    containerStats.put("memory_used", details[3]);
                    containerStats.put("memory_limit", details[5]);
                    containerStats.put("network_received", details[7]);
                    containerStats.put("network_sent", details[9]);
                    containerStats.put("disk_read", details[10]);
                    containerStats.put("disk_write", details[12]);
                    containerStats.put("pids", details[13]);
                } else {
                    containerStats.put("error", "Invalid output from docker stats");
                }
            } else {
                containerStats.put("error", "No output returned from docker stats");
            }
        } catch (IOException e) {
            containerStats.put("error", "Error executing docker stats command: " + e.getMessage());
            e.printStackTrace();
        }

        return containerStats;
    }
}
