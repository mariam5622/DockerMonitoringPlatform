package com.Backend.demo.controller;


import com.Backend.demo.service.YamlService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.*;
import java.util.Map;
@CrossOrigin(origins = "http://localhost:5174")
@RestController
@RequestMapping("/api/yaml")
public class YamlController {

    @Autowired
    private YamlService service;

//    @GetMapping("/download")
//    public ResponseEntity<InputStreamResource> downloadYaml() throws IOException {
//        String prompt = "Génère une structure YAML simple pour une application Spring Boot avec nom, version, port serveur et base de données.";
//        String yamlContent = service.generateYaml(prompt);
//
//        // Écriture dans un fichier temporaire
//        File file = File.createTempFile("spring-config-", ".yaml");
//        try (FileWriter writer = new FileWriter(file)) {
//            writer.write(yamlContent);
//        }
//
//        InputStreamResource resource = new InputStreamResource(new FileInputStream(file));
//
//        return ResponseEntity.ok()
//                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment;filename=application.yaml")
//                .contentType(MediaType.parseMediaType("application/x-yaml"))
//                .contentLength(file.length())
//                .body(resource);
//    }
//


    @PostMapping("/generate")
    public ResponseEntity<InputStreamResource> generateYamlFromPrompt(@RequestBody Map<String, String> body) throws IOException {
        String userInput = body.get("prompt");

        File yamlFile = service.generateYamlFileFromPrompt(userInput);

        InputStreamResource resource = new InputStreamResource(new FileInputStream(yamlFile));

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment;filename=generated.yaml")
                .contentType(MediaType.parseMediaType("application/x-yaml"))
                .contentLength(yamlFile.length())
                .body(resource);
    }


@PostMapping("/translate")
public ResponseEntity<String> translateFile(@RequestParam("file") MultipartFile file,
                                            @RequestParam("direction") String direction) {
    try {
        String result = service.translateContent(file, direction);
        return ResponseEntity.ok(result);
    } catch (IllegalArgumentException e) {
        return ResponseEntity.badRequest().body(e.getMessage());
    } catch (Exception e) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("File translation failed.");
    }
}


}
