package com.Backend.demo.controller;

import com.Backend.demo.service.DockerBuildService;
import com.Backend.demo.service.DockerVolumeService;
import com.Backend.demo.service.DockerBuildService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.util.List;

@RestController
@RequestMapping("/api/docker/builds")
@CrossOrigin(origins = "http://localhost:5174")
public class DockerBuildController {

    private final DockerBuildService dockerBuildService;
    @Autowired
    public DockerBuildController(DockerBuildService dockerBuildService) {
        this.dockerBuildService = dockerBuildService;
    }

    @GetMapping
    public ResponseEntity<List<String>> getAllBuilds() {
        return ResponseEntity.ok(dockerBuildService.listBuilds());
    }


}