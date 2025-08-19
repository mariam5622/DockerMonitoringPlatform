package com.Backend.demo.controller;

import com.Backend.demo.service.DockerNetworkService;
import com.github.dockerjava.api.model.Network;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.List;
import java.util.Map;

@RequestMapping("/api/docker")
@CrossOrigin(origins = "http://localhost:5173")
@RestController
public class DockerNetworkController {




    @Autowired
    private DockerNetworkService dockerNetworkService;

    @GetMapping("/networks")
    public List<Network> listNetworks() {
        return dockerNetworkService.listNetworks();
    }

    @PostMapping("/networks")
    public String createNetwork(@RequestParam String name) {
        String Id;
        Id = dockerNetworkService.createNetwork(name);
        return Id;
    }

    @PostMapping("/networks/connect")
    public String connectToNetwork(@RequestParam String containerId, @RequestParam String networkId) {
        dockerNetworkService.connectToNetwork(containerId, networkId);
        return "Connected";
    }

    @PostMapping("/networks/disconnect")
    public String disconnectFromNetwork(@RequestParam String containerId, @RequestParam String networkId) {
        dockerNetworkService.disconnectFromNetwork(containerId, networkId);
        return "Disconnected";
    }

    @DeleteMapping("/networks/{networkId}")
    public String deleteNetwork(@PathVariable String networkId) {
        dockerNetworkService.deleteNetwork(networkId);
        return "Deleted";
    }

    @GetMapping("/networks/{networkId}/containers/{containerId}/connected")
    public ResponseEntity<Boolean> isContainerConnectedToNetwork(
            @PathVariable String networkId,
            @PathVariable String containerId) {

        boolean isConnected = dockerNetworkService.isContainerConnected(networkId, containerId);
        return ResponseEntity.ok(isConnected);
    }
    @PostMapping("/networks/custom")
    public String createCustomNetwork(
            @RequestParam String name,
            @RequestParam Map<String, String> options
    ) {
        options.remove("name");

        return dockerNetworkService.createCustomNetwork(name, options);
    }
//    @GetMapping("/networks/{id}")
//    public String getNetworkDetails(@PathVariable String id) {
//        StringBuilder output = new StringBuilder();
//        String command = String.format("docker network inspect %s", id);
//
//        try {
//            ProcessBuilder builder;
//            String os = System.getProperty("os.name").toLowerCase();
//            if (os.contains("win")) {
//                builder = new ProcessBuilder("cmd.exe", "/c", command);
//            } else {
//                builder = new ProcessBuilder("bash", "-c", command);
//            }
//
//            builder.redirectErrorStream(true);
//            Process process = builder.start();
//
//            BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()));
//            String line;
//            while ((line = reader.readLine()) != null) {
//                output.append(line).append("\n");
//            }
//
//            process.waitFor();
//        } catch (Exception e) {
//            return "Error executing command: " + e.getMessage();
//        }
//
//        return output.toString().trim();
//    }



    @GetMapping("/networks/{id}")
    public String getNetworkDetails(@PathVariable String id) {
        return dockerNetworkService.inspectNetwork(id);
    }







        @PostMapping("/network/create-custom")
        public ResponseEntity<String> createCustomNetwork(
                @RequestParam String name,
                @RequestParam String driver,
                @RequestParam(required = false) String subnet,
                @RequestParam(required = false) String gateway,
                @RequestParam(required = false) String parent
        ) {
            String result = dockerNetworkService.createNetworkFromUserInput(name, driver, subnet, gateway, parent);
            return ResponseEntity.ok(result);
        }





}
