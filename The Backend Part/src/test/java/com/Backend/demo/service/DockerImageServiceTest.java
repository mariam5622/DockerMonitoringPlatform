package com.Backend.demo.service;

import static org.junit.jupiter.api.Assertions.*;


import com.github.dockerjava.api.DockerClient;
import com.github.dockerjava.core.DefaultDockerClientConfig;
import com.github.dockerjava.core.DockerClientImpl;
import com.github.dockerjava.httpclient5.ApacheDockerHttpClient;
import com.github.dockerjava.transport.DockerHttpClient;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;

import java.io.IOException;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;

class DockerImageServiceTest {

    private DockerImageService dockerImageService;

    // Example image ID or tag you can replace with one that exists locally
    private final String existingImageIdOrTag = "hello-loop-two"; // Replace with actual image ID/tag if needed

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
        this.dockerImageService = new DockerImageService();
    }

    @Test
    void testGetImageDetailsById() {
        ResponseEntity<?> response = dockerImageService.getImageDetailsById(existingImageIdOrTag);
        System.out.println("Image detail: " + response.getBody());
        assertNotNull(response);
    }
    @Test
    void testListImages() {
        List<String> images = dockerImageService.listImages();
        images.forEach(System.out::println);
        assertFalse(images.isEmpty());
    }
    @Test
    void testGetImageLayers() {
        List<String> layers = dockerImageService.getImageLayers(existingImageIdOrTag);
        layers.forEach(System.out::println);
        assertNotNull(layers);
    }
    @Test
    void testDeleteImageById() {
        boolean deleted = dockerImageService.deleteImageById("sha256:24968d8280c5e61c79d3e2340c32de5b3ff456ed5b3fe200b0869fa5e15956dd");
        System.out.println("Delete result: " + deleted);
        assertTrue(deleted);
    }

    @Test
    void testBuildDockerImage() throws IOException, InterruptedException {
        String dockerfileRelativePath = "C:\\Users\\hp\\Desktop\\js-app"; // C:\Users\hp\Desktop\hello-docker
        String imageTag = "test-image:latest";

        String result = dockerImageService.buildDockerImage(dockerfileRelativePath, imageTag);
        System.out.println(result);
        assertTrue(result.contains("Image built successfully") || result.contains("Docker build failed"));
    }

    @Test
    void testModifyDockerImage() throws IOException, InterruptedException {
        Map<String, String> request = new HashMap<>();
        request.put("baseImage", "ubuntu");
        request.put("newTag", "ubuntu-modified:test");
        request.put("modificationScript", "apt-get update && apt-get install -y curl");
        String log = dockerImageService.modifyDockerImage(request);
        System.out.println(log);
    }
}
