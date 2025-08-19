package com.Backend.demo.service;



import com.github.dockerjava.api.DockerClient;
import com.github.dockerjava.api.command.*;
import com.github.dockerjava.api.exception.NotFoundException;
import com.github.dockerjava.api.model.*;
import com.github.dockerjava.core.DefaultDockerClientConfig;
import com.github.dockerjava.core.DockerClientBuilder;
import com.github.dockerjava.core.DockerClientImpl;
import com.github.dockerjava.httpclient5.ApacheDockerHttpClient;
import com.github.dockerjava.transport.DockerHttpClient;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import java.io.IOException;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
class DockerContainerServiceTest {

    private DockerClient dockerClient;


    private DockerContainerService dockerService;

    @BeforeEach
    void setUp() {
        DefaultDockerClientConfig clientConfig = DefaultDockerClientConfig.createDefaultConfigBuilder()
                .withDockerHost("tcp://localhost:2375")
                .build();
//client http
        DockerHttpClient httpClient = new ApacheDockerHttpClient.Builder()
                .dockerHost(clientConfig.getDockerHost())
                .sslConfig(clientConfig.getSSLConfig())
                .build();
//client docker
        this.dockerClient = DockerClientImpl.getInstance(clientConfig, httpClient);
        // Create the service instance, injecting the real client
        dockerService = new DockerContainerService(dockerClient);
    }


    String containerId = "b34792ff4c808ce2fb26e733a33ef7ec32579a932e00a9eadaceb1c337bd896f";

    @Test
    void test_ListContainers() {
        List<Container> containers = dockerService.listContainers();
        for (Container container : containers) {
            System.out.println("Container ID: " + container.getId());
            System.out.println("Image: " + container.getImage());
            System.out.println("Status: " + container.getStatus());
        }
        assertNotNull(containers);
    }


    @Test
    void test_StartContainer() throws IOException, InterruptedException {
        System.out.println("container started : " + dockerService.startContainer(containerId));
    }

    @Test
    void test_StopContainer() {

        System.out.println("container stopped : " + dockerService.stopContainer(containerId));

    }

    @Test
    void test_CloneContainer() {
        System.out.println("container cloned: " + dockerService.cloneRunningContainer(containerId));
    }

    @Test
    void test_RestartContainer() {
        System.out.println(dockerService.restartContainer(containerId));
    }
    @Test
    void test_ListFilesContainer() throws IOException, InterruptedException {
        System.out.println(dockerService.listFilesInContainer(containerId , "/"));
    }
    @Test
    void test_DetailsContainer() {
        System.out.println( dockerService.getContainerDetailsById(containerId));
    }
    @Test
    void test_FindFreePort() {
       int max_retry = 10;
        System.out.println( "free port available : " + dockerService.findFreePortOne( max_retry));
    }
    @Test
    void test_DeleteContainer() {

        System.out.println( dockerService.deleteContainerById(containerId));

    }

}
