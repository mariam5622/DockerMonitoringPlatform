package com.Backend.demo.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.File;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@CrossOrigin(origins = "http://localhost:5174")

@RestController
@RequestMapping("/api/files")
public class FileController {
    @PostMapping("/list")
    public ResponseEntity<?> listFiles(@RequestParam String directoryPath) {
        File directory = new File(directoryPath);
        if (!directory.exists() || !directory.isDirectory()) {
            return ResponseEntity.badRequest().body("Invalid directory path");
        }

        List<String> fileNames = Arrays.stream(directory.listFiles())
                .map(File::getName)
                .collect(Collectors.toList());

        return ResponseEntity.ok(fileNames);
    }
}
