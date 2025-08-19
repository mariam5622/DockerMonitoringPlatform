package com.Backend.demo.service;

import com.github.dockerjava.api.DockerClient;
import com.github.dockerjava.api.command.CreateNetworkResponse;
import com.github.dockerjava.api.model.ContainerNetwork;
import com.github.dockerjava.api.model.Network;
import com.github.dockerjava.core.DefaultDockerClientConfig;
import com.github.dockerjava.core.DockerClientImpl;
import com.github.dockerjava.httpclient5.ApacheDockerHttpClient;
import com.github.dockerjava.transport.DockerHttpClient;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.List;
import java.util.Map;
@Service
public class DockerNetworkService {



    public static final Logger log = LoggerFactory.getLogger(DockerContainerService.class);
    private final DockerClient client;

    public DockerNetworkService() {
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



    public List<Network> listNetworks() {
        return client.listNetworksCmd().exec();
    }

    public String createNetwork(@RequestParam String name) {
        CreateNetworkResponse response = client.createNetworkCmd()
                .withName(name)
                .withDriver("bridge")
                .exec();
        return response.getId();
    }

    public String connectToNetwork(@RequestParam String containerId, @RequestParam String networkId) {
        client.connectToNetworkCmd()
                .withContainerId(containerId)
                .withNetworkId(networkId)
                .exec();
        return "Connected to network: " + networkId;
    }
    public String disconnectFromNetwork(@RequestParam String containerId, @RequestParam String networkId) {
        client.disconnectFromNetworkCmd()
                .withContainerId(containerId)
                .withNetworkId(networkId)
                .withForce(true)
                .exec();
        return "Disconnected";
    }

    public String deleteNetwork(@PathVariable String networkId) {
        client.removeNetworkCmd(networkId).exec();
        return "Deleted";
    }
    public boolean isContainerConnected(String networkId, String containerId) {
        Network network = client.inspectNetworkCmd().withNetworkId(networkId).exec();

        return network.getContainers() != null &&
                network.getContainers().containsKey(containerId);
    }
    public String createCustomNetwork(String name, Map<String, String> options) {
        StringBuilder output = new StringBuilder();

        StringBuilder cmdBuilder = new StringBuilder("docker network create");

        for (Map.Entry<String, String> entry : options.entrySet()) {
            cmdBuilder.append(" --").append(entry.getKey()).append(" ").append(entry.getValue());
        }

        cmdBuilder.append(" ").append(name);

        String command = cmdBuilder.toString();

        try {
            ProcessBuilder builder;

            String os = System.getProperty("os.name").toLowerCase();
            if (os.contains("win")) {
                builder = new ProcessBuilder("cmd.exe", "/c", command);
            } else {
                builder = new ProcessBuilder("bash", "-c", command);
            }

            builder.redirectErrorStream(true);
            Process process = builder.start();

            BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()));
            String line;
            while ((line = reader.readLine()) != null) {
                output.append(line).append("\n");
            }

            process.waitFor();
        } catch (Exception e) {
            return "Error executing command: " + e.getMessage();
        }

        return output.toString().trim();
    }
    public String inspectNetwork(String networkId) {
        StringBuilder output = new StringBuilder();
        String command = String.format("docker network inspect %s", networkId);

        try {
            ProcessBuilder builder;
            String os = System.getProperty("os.name").toLowerCase();
            if (os.contains("win")) {
                builder = new ProcessBuilder("cmd.exe", "/c", command);
            } else {
                builder = new ProcessBuilder("bash", "-c", command);
            }

            builder.redirectErrorStream(true);
            Process process = builder.start();

            BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()));
            String line;
            while ((line = reader.readLine()) != null) {
                output.append(line).append("\n");
            }

            process.waitFor();
        } catch (Exception e) {
            return "Error executing command: " + e.getMessage();
        }

        return output.toString().trim();
    }

    public String createNetworkFromUserInput(String name, String driver, String subnet, String gateway, String parent) {
        Map<String, String> options = new java.util.HashMap<>();
        options.put("driver", driver);

        if (subnet != null && !subnet.isEmpty()) {
            options.put("subnet", subnet);
        }
        if (gateway != null && !gateway.isEmpty()) {
            options.put("gateway", gateway);
        }
        if (parent != null && !parent.isEmpty()) {
            options.put("opt", "parent=" + parent);
        }

        return createCustomNetwork(name, options);
    }




}
