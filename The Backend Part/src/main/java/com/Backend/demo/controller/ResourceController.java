package com.Backend.demo.controller;

import com.Backend.demo.service.ResourceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/resources")
@CrossOrigin(origins = "http://localhost:5173")
public class ResourceController {

    @Autowired
    private ResourceService resourceService;

    @GetMapping
    public Map<String, Object> getSystemResources() {
        return resourceService.getSystemResources();
    }
}
