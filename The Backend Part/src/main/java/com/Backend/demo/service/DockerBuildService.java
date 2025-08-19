package com.Backend.demo.service;
import com.github.dockerjava.api.DockerClient;
import com.github.dockerjava.api.model.Image;
import com.github.dockerjava.api.command.BuildImageResultCallback;
import com.github.dockerjava.core.DefaultDockerClientConfig;
import com.github.dockerjava.core.DockerClientImpl;
import com.github.dockerjava.httpclient5.ApacheDockerHttpClient;
import com.github.dockerjava.transport.DockerHttpClient;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class DockerBuildService {


    private final DockerClient client;

    public DockerBuildService() {
        DefaultDockerClientConfig clientConfig = DefaultDockerClientConfig.createDefaultConfigBuilder()
                .withDockerHost("tcp://localhost:2375")
                .build();
//client http
        DockerHttpClient httpClient = new ApacheDockerHttpClient.Builder()
                .dockerHost(clientConfig.getDockerHost())
                .sslConfig(clientConfig.getSSLConfig())
                .build();
//client docker
        this.client = DockerClientImpl.getInstance(clientConfig, httpClient);
    }
    public List<String> listBuilds() {
        return client.listImagesCmd()
                .exec()
                .stream()
                .map(Image::getRepoTags)
                .filter(tags -> tags != null)
                .flatMap(tags -> List.of(tags).stream())
                .collect(Collectors.toList());
    }

//    public String buildImage(InputStream dockerfileInputStream, String imageName) throws Exception {
//        return dockerClient.buildImageCmd()
//                .withTags(Set.of(imageName))
//                .withDockerfile(dockerfileInputStream)
//                .exec(new BuildImageResultCallback())
//                .awaitImageId();
//    }

    public void deleteBuild(String imageId) {
        client.removeImageCmd(imageId).withForce(true).exec();
    }
}