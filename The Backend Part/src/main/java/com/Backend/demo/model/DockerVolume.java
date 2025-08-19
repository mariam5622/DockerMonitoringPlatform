package com.Backend.demo.model;

public class DockerVolume {
    private final String creationDate;
    private String name;
    private String driver;
    private String mountpoint;
    private String size;


    public DockerVolume(String name, String driver, String mountpoint, String creationDate, String size) {
        this.name = name;
        this.driver = driver;
        this.mountpoint = mountpoint;
        this.creationDate = creationDate;
        this.size = size;
    }

    public String getSize() {
        return size;
    }

    public void setSize(String size) {
        this.size = size;
    }

    public String getCreationDate() {
        return creationDate;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDriver() {
        return driver;
    }

    public void setDriver(String driver) {
        this.driver = driver;
    }

    public String getMountpoint() {
        return mountpoint;
    }

    public void setMountpoint(String mountpoint) {
        this.mountpoint = mountpoint;
    }


}
