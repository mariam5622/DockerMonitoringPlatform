package com.Backend.demo.model;

import java.util.Date;
import java.util.List;
import java.util.Map;

public class DockerContainer {
    private String id;
    private String image;
    private String status;
    private String name;
    private String ports;
    private String cpu;
    private String memoryUsage;
    private String memoryPercentage;
    private String diskReadWrite;

    public DockerContainer(String id, String image, String status, String name, String ports, String cpu, String memoryUsage, String memoryPercentage, String diskReadWrite) {
        this.id = id;
        this.image = image;
        this.status = status;
        this.name = name;
        this.ports = ports;
        this.cpu = cpu;
        this.memoryUsage = memoryUsage;
        this.memoryPercentage = memoryPercentage;
        this.diskReadWrite = diskReadWrite;
    }

    public DockerContainer() {
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getImage() {
        return image;
    }

    public void setImage(String image) {
        this.image = image;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getPorts() {
        return ports;
    }

    public void setPorts(String ports) {
        this.ports = ports;
    }

    public String getCpu() {
        return cpu;
    }

    public void setCpu(String cpu) {
        this.cpu = cpu;
    }

    public String getMemoryUsage() {
        return memoryUsage;
    }

    public void setMemoryUsage(String memoryUsage) {
        this.memoryUsage = memoryUsage;
    }

    public String getMemoryPercentage() {
        return memoryPercentage;
    }

    public void setMemoryPercentage(String memoryPercentage) {
        this.memoryPercentage = memoryPercentage;
    }

    public String getDiskReadWrite() {
        return diskReadWrite;
    }

    public void setDiskReadWrite(String diskReadWrite) {
        this.diskReadWrite = diskReadWrite;
    }
}
