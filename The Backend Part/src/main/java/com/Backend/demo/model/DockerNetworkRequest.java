package com.Backend.demo.model;

public class DockerNetworkRequest {

    private String name;
    private String driver;
    private String subnet;
    private String gateway;

    public DockerNetworkRequest() {
    }

    public DockerNetworkRequest(String name, String driver, String subnet, String gateway) {
        this.name = name;
        this.driver = driver;
        this.subnet = subnet;
        this.gateway = gateway;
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

    public String getSubnet() {
        return subnet;
    }

    public void setSubnet(String subnet) {
        this.subnet = subnet;
    }

    public String getGateway() {
        return gateway;
    }

    public void setGateway(String gateway) {
        this.gateway = gateway;
    }
}
