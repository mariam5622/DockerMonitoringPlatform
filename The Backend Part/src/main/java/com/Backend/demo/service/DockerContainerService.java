package com.Backend.demo.service;

import com.github.dockerjava.api.DockerClient;
import com.github.dockerjava.api.command.*;
import com.github.dockerjava.api.exception.NotFoundException;
import com.github.dockerjava.api.model.*;
import com.github.dockerjava.core.DefaultDockerClientConfig;
import com.github.dockerjava.core.DockerClientImpl;
import com.github.dockerjava.httpclient5.ApacheDockerHttpClient;
import com.github.dockerjava.transport.DockerHttpClient;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.net.ServerSocket;
import java.util.*;
import java.util.stream.Collectors;


@Service
public class DockerContainerService {

    public static final Logger log = LoggerFactory.getLogger(DockerContainerService.class);
    private final DockerClient client;

    public DockerContainerService() {
        DefaultDockerClientConfig clientConfig = DefaultDockerClientConfig.createDefaultConfigBuilder()
                .withDockerHost("tcp://localhost:2375")
                .build();
//client http
        DockerHttpClient httpClient = new ApacheDockerHttpClient.Builder()
                .dockerHost(clientConfig.getDockerHost())
                .sslConfig(clientConfig.getSSLConfig())
                .build();
//client docker
        this.client = DockerClientImpl.getInstance(clientConfig, httpClient);
    }


    // display all containers
    public List<Container> listContainers() {
        return client.listContainersCmd().withShowAll(true).exec();
    }


    public DockerContainerService(DockerClient client) {
        this.client = client;
    }


    // get the status of one container knowing its ID
    public String getContainerStatus(String containerId) {
        InspectContainerResponse container = client.inspectContainerCmd(containerId).exec();
        return container.getState().getStatus(); // e.g., "running", "exited"
    }




    // get the details of one container knowing its ID
    public ResponseEntity<?> getContainerDetailsById(String containerId) {
        List<Container> containers = listContainers();

        if (containers.isEmpty()) {
            log.info("No containers found.");
            return new ResponseEntity<>("No containers found.", HttpStatus.NOT_FOUND);
        }

        // Find the container with the matching ID
        Container container = containers.stream()
                .filter(c -> c.getId().equals(containerId))
                .findFirst()
                .orElse(null);

        if (container == null) {
            log.info("Container with ID {} not found.", containerId);
            return new ResponseEntity<>("Container not found.", HttpStatus.NOT_FOUND);
        }

        Map<String, Object> details = new HashMap<>();
        details.put("Id", container.getId());
        details.put("Image", container.getImage());
        details.put("Status", container.getStatus());
        details.put("Name", String.join(", ", container.getNames()));
        details.put("CreatedAt", container.getCreated());


        try {
            InspectContainerResponse inspectResponse = client.inspectContainerCmd(container.getId()).exec();

            Map<ExposedPort, Ports.Binding[]> portBindings =
                    inspectResponse.getNetworkSettings().getPorts().getBindings();

            List<Map<String, String>> flatPortsList = new ArrayList<>();
            if (portBindings != null && !portBindings.isEmpty()) {
                portBindings.forEach((exposedPort, bindings) -> {
                    if (bindings != null) {
                        for (Ports.Binding binding : bindings) {
                            Map<String, String> portInfo = new HashMap<>();
                            portInfo.put("ContainerPort", exposedPort.toString());
                            portInfo.put("HostPort", binding.getHostPortSpec());
                            portInfo.put("HostIp", binding.getHostIp() != null ? binding.getHostIp() : "0.0.0.0");
                            flatPortsList.add(portInfo);

                            log.info("Container: {} | Exposed: {} -> Host: {}:{}",
                                    String.join(", ", container.getNames()),
                                    exposedPort,
                                    portInfo.get("HostIp"),
                                    portInfo.get("HostPort"));
                        }
                    }
                });
            } else {
                log.info("No exposed ports found for container: {}", String.join(", ", container.getNames()));
            }

            details.put("Ports", flatPortsList);

        } catch (Exception e) {
            log.error("Failed to inspect container {}: {}", container.getId(), e.getMessage());
            details.put("Ports", Collections.emptyList());
        }

        // Add dummy stats for now
        details.put("CPU", "N/A");
        details.put("MemoryUsage", "N/A");
        details.put("MemoryPercentage", "N/A");
        details.put("DiskReadWrite", "N/A");

        return new ResponseEntity<>(details, HttpStatus.OK);
    }


    // get the details of all containers
    public ResponseEntity<?> getContainerDetails() {
        List<Container> containers = listContainers();

        if (containers.isEmpty()) {
            log.info("No containers found.");
            return new ResponseEntity<>("No containers found.", HttpStatus.NOT_FOUND);
        }

        List<Map<String, Object>> containerDetails = containers.stream().map(container -> {

            Map<String, Object> details = new HashMap<>();
            details.put("Id", container.getId());
            details.put("Image", container.getImage());
            details.put("Status", container.getStatus());
            details.put("Name", String.join(", ", container.getNames()));
            System.out.println(String.join(", ", container.getNames()));

            try {
                InspectContainerResponse inspectResponse = client.inspectContainerCmd(container.getId()).exec();
                List<Map<String, String>> flatPortsList = new ArrayList<>();
                Map<ExposedPort, Ports.Binding[]> portBindings = inspectResponse.getNetworkSettings().getPorts().getBindings();
                //****************  inspectResponse.getPlatform()********************************** USE THISSS its the solutionnn!!!
                if (portBindings != null && !portBindings.isEmpty()) {
                    portBindings.forEach((exposedPort, bindings) -> {
                        if (bindings != null) {
                            for (Ports.Binding binding : bindings) {
                                Map<String, String> portInfo = new HashMap<>();
                                portInfo.put("ContainerPort", exposedPort.toString());
                                portInfo.put("HostPort", binding.getHostPortSpec());
                                portInfo.put("HostIp", binding.getHostIp());
                                flatPortsList.add(portInfo);

                                log.info("Container: {} | Exposed: {} -> Host: {}:{}",
                                        String.join(", ", container.getNames()),
                                        exposedPort,
                                        binding.getHostIp(),
                                        binding.getHostPortSpec());
                            }
                        }
                    });
                } else {
                    log.info("No exposed ports found for container: {}", String.join(", ", container.getNames()));
                }

                details.put("Ports", flatPortsList);
            } catch (Exception e) {
                log.error("Failed to inspect container {}: {}", container.getId(), e.getMessage());
                details.put("Ports", Collections.emptyList()); // fallback
            }

            return details;
        }).collect(Collectors.toList());

        return new ResponseEntity<>(containerDetails, HttpStatus.OK);
    }


    // delete one container using its ID
    public String deleteContainerById(String containerId) {
        try {
            client.removeContainerCmd(containerId).withForce(true).exec();
            return "Container with the id: " + containerId + " was deleted successfully.";
        } catch (NotFoundException e) {
            return "Error: Container with the id: " + containerId + " was not found.";
        } catch (Exception e) {
            return "Error: Could not delete container.";
        }
    }

    public String listFilesInContainer(String containerId, String path) throws IOException, InterruptedException {
        ProcessBuilder processBuilder = new ProcessBuilder("docker", "exec", containerId, "ls", "-al", path);
        processBuilder.redirectErrorStream(true);
        Process process = processBuilder.start();

        BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()));
        StringBuilder fileList = new StringBuilder();
        String line;
        while ((line = reader.readLine()) != null) {
            fileList.append(line).append("\n");
        }

        int exitCode = process.waitFor();
        if (exitCode == 0) {
            return fileList.toString();
        } else {
            throw new RuntimeException("Failed to list files in path: " + path);
        }
    }

    public String restartContainer(String containerId) {
        try {
            RestartContainerCmd restartCmd = client.restartContainerCmd(containerId);
            restartCmd.exec();
            return "Container " + containerId + " restarted successfully.";
        } catch (Exception e) {
            throw new RuntimeException("Failed to restart container: " + e.getMessage(), e);
        }
    }

    // start one container using its ID
    public String createAndStartContainerByIdOne(String imageId, int containerPort, int hostPort) {
        if (hostPort == -1) {
            hostPort = findFreePortOne(10);
        }

        ExposedPort tcpContainerPort = ExposedPort.tcp(containerPort);
        Ports portBindings = new Ports();
        portBindings.bind(tcpContainerPort, Ports.Binding.bindPort(hostPort));

        CreateContainerResponse container = client.createContainerCmd(imageId)
                .withExposedPorts(tcpContainerPort)
                .withHostConfig(
                        HostConfig.newHostConfig()
                                .withPortBindings(portBindings)
                )
                .exec();

        client.startContainerCmd(container.getId()).exec();

        InspectContainerResponse containerInfo = client.inspectContainerCmd(container.getId()).exec();
        Ports.Binding[] bindings = containerInfo.getNetworkSettings()
                .getPorts()
                .getBindings()
                .get(tcpContainerPort);

        if (bindings == null || bindings.length == 0 || bindings[0] == null) {
            throw new RuntimeException("Failed to retrieve port bindings for container port: " + containerPort);
        }

        int assignedHostPort = Integer.parseInt(bindings[0].getHostPortSpec());

        return "Container started with ID: " + container.getId() + " on host port " + assignedHostPort;
    }




    public int findFreePortOne(int maxTries) {
        for (int i = 0; i < maxTries; i++) {
            try (ServerSocket socket = new ServerSocket(0)) {
                socket.setReuseAddress(true);
                int port = socket.getLocalPort();
                return port;
            } catch (IOException e) {
            }
        }
        throw new RuntimeException("Failed to find a free port after " + maxTries + " attempts");
    }


    // service method for cloning a running container
    public String cloneRunningContainer(String containerId) {
        try {
            String newImageId = client.commitCmd(containerId)
                    .withRepository("cloned-container")
                    .withTag(UUID.randomUUID().toString().substring(0, 8))
                    .exec();

            log.info("New image id : {}", newImageId);

            CreateContainerResponse clonedContainer = client.createContainerCmd(newImageId)
                    .exec();

            client.startContainerCmd(clonedContainer.getId()).exec();

            log.info("✅ Cloned container started with ID: {}", clonedContainer.getId());

            return "✅ Successfully cloned and started container with ID: " + clonedContainer.getId();
        } catch (Exception e) {
            log.error("❌ Failed to clone container: {}", e.getMessage());
            return "❌ Failed to clone container: " + e.getMessage();
        }
    }





    public boolean stopContainer(String containerId) {
        try {
            client.stopContainerCmd(containerId).exec();
            return true;
        } catch (RuntimeException e) {

            return false;
        }
    }
    public boolean startContainer(String containerId) throws IOException, InterruptedException {
        try {
            client.startContainerCmd(containerId).exec();
            return true;
        } catch (RuntimeException e) {

            return false;
        }
    }


//    public String executeCommand(String cmd) {
//        try {
//            if (cmd.equals("ps")) {
//                return client.listContainersCmd()
//                        .withShowAll(true).exec().stream()
//                        .map(container -> container.getId().substring(0, 12) + " - " + Arrays.toString(container.getNames()))
//                        .collect(Collectors.joining("\n"));
//            } else if (cmd.startsWith("start ")) {
//                String id = cmd.split(" ")[1];
//                client.startContainerCmd(id).exec();
//                return "Started container " + id;
//            } else if (cmd.startsWith("stop ")) {
//                String id = cmd.split(" ")[1];
//                client.stopContainerCmd(id).exec();
//                return "Stopped container " + id;
//            } else {
//                return "Unknown command: " + cmd;
//            }
//        } catch (Exception e) {
//            return "Error: " + e.getMessage();
//        }
//    }

    public String executeCommand(String cmd) {
        try {
            Process process = Runtime.getRuntime().exec(cmd);
            BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()));
            StringBuilder output = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) {
                output.append(line).append("\n");
            }
            process.waitFor();
            return output.toString();
        } catch (Exception e) {
            return "Error: " + e.getMessage();
        }
    }



    public InspectContainerResponse inspectContainer(String containerId) {
        return client.inspectContainerCmd(containerId).exec();
    }

}