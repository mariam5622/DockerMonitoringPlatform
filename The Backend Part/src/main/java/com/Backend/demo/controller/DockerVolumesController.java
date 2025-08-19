package com.Backend.demo.controller;

import com.Backend.demo.model.DockerVolume;
import com.Backend.demo.service.DockerVolumeService;
import com.github.dockerjava.api.command.CreateVolumeResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/docker/volumes")
@CrossOrigin(origins = "http://localhost:5174")

public class DockerVolumesController {

    private final DockerVolumeService dockerVolumeService;
    @Autowired
    public DockerVolumesController(DockerVolumeService dockerVolumeService) {
        this.dockerVolumeService = dockerVolumeService;
    }

    @GetMapping
    public ResponseEntity<List<DockerVolume>> getAllVolumes() throws IOException {
        List<DockerVolume> volumes = dockerVolumeService.listAllVolumes();
        if (volumes == null || volumes.isEmpty()) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(volumes);
    }

    @PostMapping("/create")
    public ResponseEntity<CreateVolumeResponse> createVolume(@RequestParam String volumeName) {
        CreateVolumeResponse response = dockerVolumeService.createVolume(volumeName);
        return ResponseEntity.ok(response);
    }
    @DeleteMapping("/remove/{volumeName}")
    public ResponseEntity<String> removeVolume(@PathVariable String volumeName) {
        dockerVolumeService.removeVolume(volumeName);
        return ResponseEntity.ok(" volume " + volumeName + " removed !");
    }
    @PostMapping("/clone")
    public ResponseEntity<String> cloneVolume(
            @RequestParam String sourceVolumeName,
            @RequestParam String targetVolumeName
    ) {
        String result = dockerVolumeService.cloneVolume(sourceVolumeName, targetVolumeName);
        return ResponseEntity.ok(result);
    }



    @PostMapping("/snapshot")
    public ResponseEntity<String> snapshotContainerWithVolume(
            @RequestParam String containerId
    ) {
        String result = dockerVolumeService.snapshotContainerWithVolume(containerId);
        return ResponseEntity.ok(result);
    }


    @GetMapping("/container-volumes/{containerId}")
    public ResponseEntity<List<String>> getVolumesForContainer(@PathVariable String containerId) {
        List<String> volumes = dockerVolumeService.getVolumesForContainer(containerId);
        if (volumes.isEmpty()) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(volumes);
    }

}
