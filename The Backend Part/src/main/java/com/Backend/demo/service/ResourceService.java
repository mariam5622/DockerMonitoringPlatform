package com.Backend.demo.service;

import jakarta.annotation.PostConstruct;
import oshi.SystemInfo;
import oshi.hardware.CentralProcessor;
import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.lang.management.ManagementFactory;
import java.util.*;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

@Service
public class ResourceService {

    private final com.sun.management.OperatingSystemMXBean osBean =
            (com.sun.management.OperatingSystemMXBean) ManagementFactory.getOperatingSystemMXBean();

    private final SystemInfo systemInfo = new SystemInfo();
    private final CentralProcessor processor = systemInfo.getHardware().getProcessor();

    private volatile int latestDiskActivity = 0;
    private volatile int latestCpuUsage = 0;

    @PostConstruct
    public void init() {
        long totalActivityStart = getDiskActivityBytes();
        try {
            Thread.sleep(300);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        long totalActivityEnd = getDiskActivityBytes();
        long delta = totalActivityEnd - totalActivityStart;
        latestDiskActivity = (int) (delta / (1024 * 1024)); // MB/s

        Executors.newSingleThreadScheduledExecutor().scheduleAtFixedRate(() -> {
            // CPU
            long[][] prevTicks = processor.getProcessorCpuLoadTicks();
            try {
                Thread.sleep(300);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
            double[] loadPerCore = processor.getProcessorCpuLoadBetweenTicks(prevTicks);
            double avgLoad = Arrays.stream(loadPerCore).average().orElse(0.0);
            latestCpuUsage = (int) Math.round(avgLoad * 100);

            // Disk
            long start = getDiskActivityBytes();
            try {
                Thread.sleep(1000);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
            long end = getDiskActivityBytes();
            long deltaActivity = end - start;
            // Correction ici : on utilise deltaActivity, pas delta
            latestDiskActivity = Math.max(0, (int) (deltaActivity / (1024 * 1024)));

            // 
            // System.out.println("Disk activity bytes delta: " + deltaActivity);

        }, 1, 1, TimeUnit.SECONDS);
    }

    public Map<String, Object> getSystemResources() {
        Map<String, Object> data = new HashMap<>();

        data.put("cpuLoad", getCpuUsage());
        data.put("usedMemory", getMemoryUsage());
        data.put("diskUsage", getDiskUsage());
        data.putAll(getDockerStats());

        return data;
    }

    private int getCpuUsage() {
        return latestCpuUsage;
    }

    private int getMemoryUsage() {
        long totalMemory = systemInfo.getHardware().getMemory().getTotal();
        long availableMemory = systemInfo.getHardware().getMemory().getAvailable();
        return (int) Math.round(((double) (totalMemory - availableMemory) / totalMemory) * 100);
    }

    private long getDiskActivityBytes() {
        return systemInfo.getHardware().getDiskStores().stream()
                .mapToLong(disk -> {
                    disk.updateAttributes(); // rafraîchir les stats
                    return disk.getReadBytes() + disk.getWriteBytes();
                })
                .sum();
    }

    private int getDiskUsage() {
        return latestDiskActivity;
    }

    private Map<String, Object> getDockerStats() {
        Map<String, Object> dockerStats = new HashMap<>();
        boolean isWindows = System.getProperty("os.name").toLowerCase().contains("win");

        try {
            dockerStats.put("runningContainers", executeCommand(isWindows ?
                    "cmd /c docker ps -q | find /c /v \"\"" :
                    "sh -c 'docker ps -q | wc -l'"));

            dockerStats.put("totalContainers", executeCommand(isWindows ?
                    "cmd /c docker ps -a -q | find /c /v \"\"" :
                    "sh -c 'docker ps -a -q | wc -l'"));

            dockerStats.put("dockerImages", executeCommand(isWindows ?
                    "cmd /c docker images -q | find /c /v \"\"" :
                    "sh -c 'docker images -q | wc -l'"));

            dockerStats.put("containerDetails", getRunningContainerDetails());
        } catch (Exception e) {
            dockerStats.put("error", "Docker not installed or not running.");
        }

        return dockerStats;
    }

    private List<Map<String, String>> getRunningContainerDetails() {
        List<Map<String, String>> containers = new ArrayList<>();
        boolean isWindows = System.getProperty("os.name").toLowerCase().contains("win");

        try {
            Process process = isWindows ?
                    new ProcessBuilder("cmd", "/c", "docker stats --no-stream --format \"{{.Name}} {{.CPUPerc}} {{.MemUsage}}\"").start() :
                    new ProcessBuilder("sh", "-c", "docker stats --no-stream --format \"{{.Name}} {{.CPUPerc}} {{.MemUsage}}\"").start();

            BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()));
            String line;

            while ((line = reader.readLine()) != null) {
                String[] details = line.split(" ");
                if (details.length >= 3) {
                    Map<String, String> container = new HashMap<>();
                    container.put("name", details[0]);
                    container.put("cpu", details[1]);
                    container.put("memory", details[2] + " " + (details.length > 3 ? details[3] : ""));
                    containers.add(container);
                }
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return containers;
    }

    private int executeCommand(String command) throws Exception {
        Process process = new ProcessBuilder(command.split(" ")).start();
        BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()));
        String output = reader.readLine();
        return output != null ? Integer.parseInt(output.trim()) : 0;
    }
}
