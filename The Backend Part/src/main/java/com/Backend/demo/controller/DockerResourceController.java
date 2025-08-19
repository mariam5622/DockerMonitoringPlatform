package com.Backend.demo.controller;

import com.Backend.demo.service.DockerResourceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/resources")
@CrossOrigin(origins = "http://localhost:5173")

public class DockerResourceController {

    private final DockerResourceService dockerResourceService;

    @Autowired
        public DockerResourceController(DockerResourceService dockerResourceService) {
        this.dockerResourceService = dockerResourceService;
    }

    @GetMapping("/{containerId}")
    public Map<String, String> getContainerStatsById(@PathVariable String containerId) {
        return dockerResourceService.getContainerStats(containerId);
    }

}


