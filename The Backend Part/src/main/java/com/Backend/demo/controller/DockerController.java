package com.Backend.demo.controller;



import com.Backend.demo.service.DockerSnapshotService;
import com.github.dockerjava.api.model.Network;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/docker")
@CrossOrigin(origins = "http://localhost:5174")

public class DockerController {

    @Autowired
    private DockerSnapshotService dockerService;






    @PostMapping("/snapshot/{containerId}")
    public String createSnapshot(@PathVariable String containerId,
                                 @RequestParam String snapshotName) {
        try {
            return dockerService.createSnapshot(containerId, snapshotName);
        } catch (Exception e) {
            return "Snapshot failed: " + e.getMessage();
        }
    }

    @PostMapping("/restore")
    public String restoreSnapshot(@RequestParam String imageName,
                                  @RequestParam String newContainerName) {
        try {
            return dockerService.restoreFromSnapshot(imageName, newContainerName);
        } catch (Exception e) {
            return "Restore failed: " + e.getMessage();
        }
    }
}
