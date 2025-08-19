package com.Backend.demo.controller;
import com.Backend.demo.service.DockerImageService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

import com.Backend.demo.service.DockerContainerService;
import com.github.dockerjava.api.model.Container;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.io.File;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/docker")
@CrossOrigin(origins = "http://localhost:5174")
public class DockerImageController {

    @Autowired
    private DockerImageService dockerImageService;



    @GetMapping("images/details/{id}")
    public ResponseEntity<?> getImageDetails(@PathVariable("id") String imageId) {
        return dockerImageService.getImageDetailsById(imageId);
    }
    @GetMapping("images/details")
    public ResponseEntity<?> getAllImagesDetailed() {
        System.out.println(dockerImageService.getImagesDetails());
        return dockerImageService.getImagesDetails();
    }
    @GetMapping("/image-layers/{imageId}")
    public ResponseEntity<List<String>> getImageLayers(@PathVariable String imageId) {
        try {
            List<String> layers = dockerImageService.getImageLayers(imageId);
            return ResponseEntity.ok(layers);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(List.of("Error: " + e.getMessage()));
        }
    }

    @PostMapping("/image/modify")
    public ResponseEntity<String> modifyDockerImage(@RequestBody Map<String, String> request) {
        String baseImage = request.get("baseImage");
        String newTag = request.get("newTag");

        if (baseImage == null || baseImage.isEmpty() || newTag == null || newTag.isEmpty()) {
            return ResponseEntity.badRequest().body("baseImage and newTag must be provided.");
        }

        try {
            String log = dockerImageService.modifyDockerImage(request);
            return ResponseEntity.ok(log);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(" Error: " + e.getMessage());
        }
    }



    /// images:

    @GetMapping("/images")
    public List<String> listImages() {

        return dockerImageService.listImages();
    }

    @PostMapping("/build")
    public ResponseEntity<String> buildImage(@RequestBody Map<String, String> request) {
        String dockerfilePath = request.get("dockerfilePath");
        String imageTag = request.get("imageTag");

        try {
            String result = dockerImageService.buildDockerImage(dockerfilePath, imageTag);
            if (!result.startsWith("Error")) {
                return ResponseEntity.ok(result);
            } else {
                return ResponseEntity.badRequest().body(result);
            }
        } catch (IOException | InterruptedException e) {
            return ResponseEntity.status(500).body("Internal error: " + e.getMessage());
        }
    }




    @DeleteMapping("/image/delete/{imageId}")
    public ResponseEntity<String> deleteImage(@PathVariable String imageId) {
        boolean deleted = dockerImageService.deleteImageById(imageId);

        if (deleted) {
            return ResponseEntity.ok("Image " + imageId + " deleted successfully.");
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Image " + imageId + " not found.");
        }
    }

}
