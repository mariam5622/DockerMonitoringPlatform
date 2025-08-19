package com.Backend.demo.service;


import com.github.dockerjava.api.DockerClient;
import com.github.dockerjava.api.model.Network;
import com.github.dockerjava.core.DefaultDockerClientConfig;
import com.github.dockerjava.core.DockerClientImpl;
import com.github.dockerjava.httpclient5.ApacheDockerHttpClient;
import com.github.dockerjava.transport.DockerHttpClient;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;

class DockerNetworkServiceTest {

    private DockerNetworkService dockerNetworkService;
    private String testNetworkName;
    private String testNetworkId;

    @BeforeEach
    void setUp() {
        DefaultDockerClientConfig config = DefaultDockerClientConfig.createDefaultConfigBuilder()
                .withDockerHost("tcp://localhost:2375")
                .build();

        DockerHttpClient httpClient = new ApacheDockerHttpClient.Builder()
                .dockerHost(config.getDockerHost())
                .sslConfig(config.getSSLConfig())
                .build();

        DockerClient client = DockerClientImpl.getInstance(config, httpClient);
        dockerNetworkService = new DockerNetworkService();

        testNetworkName = "test-network-" + UUID.randomUUID();
    }

    @Test
    void testCreateAndDeleteNetwork() {
        String networkId = dockerNetworkService.createNetwork(testNetworkName);
        assertNotNull(networkId);
        System.out.println("Created network with ID: " + networkId);

        String result = dockerNetworkService.deleteNetwork(networkId);
        assertEquals("Deleted", result);
    }

    @Test
    void testListNetworks() {
        List<Network> networks = dockerNetworkService.listNetworks();
        assertNotNull(networks);
        assertFalse(networks.isEmpty());
        networks.forEach(net -> System.out.println(net.getName() + " - " + net.getId()));
    }

    @Test
    void testCustomNetworkCreation() {
        Map<String, String> options = new HashMap<>();
        options.put("driver", "bridge");

        String output = dockerNetworkService.createCustomNetwork(testNetworkName, options);
        System.out.println("Custom network output:\n" + output);

    }

    @Test
    void testInspectNetwork() {
        String networkId = "44a3a4dd46428eacec4acbdd6bc17752ace26ce02141f0113bfdda008e64a535";
        String result = dockerNetworkService.inspectNetwork(networkId);
        System.out.println("Network inspection result:\n" + result);

    }

    @Test
    void testConnectDisconnectContainer() {
        String containerId = "e643c80c6947359b1b508f105c7d0349b5353342483f2cb6903efa4ceaa96a59";
        String networkId = dockerNetworkService.createNetwork(testNetworkName);
        try {
            String connectResult = dockerNetworkService.connectToNetwork(containerId, networkId);
            System.out.println(connectResult);
            assertTrue(connectResult.contains("Connected"));
            boolean isConnected = dockerNetworkService.isContainerConnected(networkId, containerId);
            assertTrue(isConnected);
            String disconnectResult = dockerNetworkService.disconnectFromNetwork(containerId, networkId);
            System.out.println(disconnectResult);
            assertEquals("Disconnected", disconnectResult);
        } finally {
            dockerNetworkService.deleteNetwork(networkId);
        }
    }
}
