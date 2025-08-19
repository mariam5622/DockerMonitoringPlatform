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
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.File;
import java.io.IOException;
import java.io.InputStreamReader;
import java.net.ServerSocket;
import java.util.*;
import java.util.stream.Collectors;


@Service
public class DockerImageService {

    public static final Logger log = LoggerFactory.getLogger(DockerContainerService.class);
    private final DockerClient client;

    public DockerImageService() {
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




// get all images details
    public ResponseEntity<?> getImagesDetails() {
        List<Image> images = client.listImagesCmd().exec();

        if (images.isEmpty()) {
            log.info("No images found.");
            return new ResponseEntity<>("No images found.", HttpStatus.NOT_FOUND);
        }

        List<Map<String, Object>> imageDetails = new ArrayList<>();
        for (Image image : images) {
            Map<String, Object> details = new HashMap<>();
            details.put("Id", image.getId());
            details.put("RepoTags", image.getRepoTags() != null ? Arrays.asList(image.getRepoTags()) : "None");
            details.put("Size", image.getSize() / (1024 * 1024) + " MB");
            details.put("Created", new Date(image.getCreated() * 1000L));
            details.put("Containers",  image.getContainers());
            details.put("Labels",  image.getLabels());


            imageDetails.add(details);
        }
        return new ResponseEntity<>(imageDetails, HttpStatus.OK);
    }






    // display one images details knowing its ID
    public ResponseEntity<?> getImageDetailsById(String imageId) {
        List<Image> images = client.listImagesCmd().exec();

        Optional<Image> matchedImage = images.stream()
                .filter(image -> image.getId().startsWith(imageId) ||
                        (image.getRepoTags() != null && Arrays.stream(image.getRepoTags()).anyMatch(tag -> tag.contains(imageId))))
                .findFirst();

        if (!matchedImage.isPresent()) {
            log.info("Image with ID '{}' not found.", imageId);
            return new ResponseEntity<>("Image not found.", HttpStatus.NOT_FOUND);
        }

        Image image = matchedImage.get();
        Map<String, Object> details = new HashMap<>();
        details.put("Id", image.getId());
        details.put("RepoTags", image.getRepoTags() != null ? Arrays.asList(image.getRepoTags()) : "None");
        details.put("Size", image.getSize() / (1024 * 1024) + " MB");
        details.put("Created", new Date(image.getCreated() * 1000L));
        details.put("Containers", image.getContainers());
        details.put("Labels", image.getLabels());

        return new ResponseEntity<>(details, HttpStatus.OK);
    }





    public List<String> getImageLayers(String imageId) {
        List<String> layers = new ArrayList<>();

        try {
            ProcessBuilder builder = new ProcessBuilder("docker", "history", "--no-trunc", "--format", "{{.CreatedBy}}", imageId);
            builder.redirectErrorStream(true);
            Process process = builder.start();

            try (BufferedReader reader = new BufferedReader(
                    new InputStreamReader(process.getInputStream()))) {
                String line;
                while ((line = reader.readLine()) != null) {
                    layers.add(line.trim());
                }
            }

            int exitCode = process.waitFor();
            if (exitCode != 0) {
                throw new RuntimeException("Docker command failed with exit code: " + exitCode);
            }

        } catch (Exception e) {
            throw new RuntimeException("Failed to retrieve image layers", e);
        }

        return layers;
    }





    // dispaly all images -> returns a List of
    public List<String> listImages() {
        List<Image> images = client.listImagesCmd().exec();
        return images.stream()
                .map(image -> "ID: " + image.getId() + " | Tags: " + String.join(",", image.getRepoTags()))
                .collect(Collectors.toList());
    }




    // delete an image using its ID
    public boolean deleteImageById(String imageId) {
        try {
            System.out.println("Attempting to delete image: " + imageId);

            RemoveImageCmd removeImageCmd = client.removeImageCmd(imageId);
            removeImageCmd.withForce(true);
            removeImageCmd.exec();

            System.out.println("Image deleted successfully.");
            return true;
        } catch (NotFoundException e) {
            System.err.println("Image not found: " + imageId);
            return false;
        } catch (Exception e) {
            System.err.println("Error deleting image: " + e.getMessage());
            return false;
        }
    }


    @Value("${docker.base-dir}")
    private String dockerBaseDir;

    public String buildDockerImage(String dockerfilePath, String imageTag) throws IOException, InterruptedException {
        if (dockerfilePath == null || dockerfilePath.trim().isEmpty()) {
            return "Error: Invalid Dockerfile path.";
        }

        if (imageTag == null || imageTag.trim().isEmpty()) {
            imageTag = "custom-image:latest";
        }

        File baseDir;
        File inputPath = new File(dockerfilePath.trim());

        if (!inputPath.isAbsolute()) {
            baseDir = new File(dockerBaseDir, dockerfilePath.trim()).getCanonicalFile();
        } else {
            baseDir = inputPath.getCanonicalFile();
        }

        if (!baseDir.exists() || !baseDir.isDirectory()) {
            return "Error: Dockerfile directory does not exist! Checked path: " + baseDir.getAbsolutePath();
        }

        ProcessBuilder pb = new ProcessBuilder("docker", "build", "-t", imageTag, baseDir.getAbsolutePath());
        pb.redirectErrorStream(true);
        Process process = pb.start();

        BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()));
        StringBuilder output = new StringBuilder();
        String line;

        while ((line = reader.readLine()) != null) {
            output.append(line).append("\n");
        }

        int exitCode = process.waitFor();
        if (exitCode == 0) {
            return "Image built successfully with tag: `" + imageTag + "`\n" + output;
        } else {
            return "Error ! Docker build failed:\n" + output;
        }

    }


    public String modifyDockerImage(Map<String, String> request) throws IOException, InterruptedException {
        String baseImage = request.get("baseImage");
        String newTag = request.get("newTag");
        String modificationScript = request.get("modificationScript");

        String containerName = "temp-modifier-" + System.currentTimeMillis();
        StringBuilder log = new StringBuilder();

        Process runContainer = new ProcessBuilder(
                "docker", "run", "--name", containerName, "-dit", baseImage, "/bin/bash"
        ).start();
        runContainer.waitFor();

        log.append("Container started: ").append(containerName).append("\n");

        if (modificationScript != null && !modificationScript.trim().isEmpty()) {
            Process execMod = new ProcessBuilder(
                    "docker", "exec", containerName, "bash", "-c", modificationScript
            ).redirectErrorStream(true).start();

            BufferedReader reader = new BufferedReader(new InputStreamReader(execMod.getInputStream()));
            String line;
            while ((line = reader.readLine()) != null) {
                log.append(line).append("\n");
            }
            execMod.waitFor();
            log.append("Modification script executed.\n");
        }

        Process commit = new ProcessBuilder("docker", "commit", containerName, newTag).start();
        commit.waitFor();
        log.append("Image committed with tag: ").append(newTag).append("\n");

        new ProcessBuilder("docker", "rm", "-f", containerName).start().waitFor();
        log.append("Temporary container removed.\n");

        return log.toString();
    }
}