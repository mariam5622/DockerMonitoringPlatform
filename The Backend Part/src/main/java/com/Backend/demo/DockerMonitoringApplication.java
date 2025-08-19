package com.Backend.demo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.CrossOrigin;

@CrossOrigin(origins = "http://localhost:5175")

@SpringBootApplication
public class DockerMonitoringApplication {

	public static void main(String[] args) {
		SpringApplication.run(DockerMonitoringApplication.class, args);
	}

}
