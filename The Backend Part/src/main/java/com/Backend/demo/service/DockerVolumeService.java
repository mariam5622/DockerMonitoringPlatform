package com.Backend.demo.service;

import com.Backend.demo.model.DockerVolume;
import com.github.dockerjava.api.DockerClient;
import com.github.dockerjava.api.command.CreateVolumeResponse;
import com.github.dockerjava.api.command.InspectContainerResponse;
import com.github.dockerjava.api.command.InspectVolumeResponse;
import com.github.dockerjava.api.command.ListVolumesResponse;
import com.github.dockerjava.core.DefaultDockerClientConfig;
import com.github.dockerjava.core.DockerClientImpl;
import com.github.dockerjava.httpclient5.ApacheDockerHttpClient;
import com.github.dockerjava.transport.DockerHttpClient;
import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;

@Service
public class DockerVolumeService {

    private final DockerClient client;

    public DockerVolumeService() {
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

    public List<InspectVolumeResponse> listAllVolumesInspect() {
        return client.listVolumesCmd().exec().getVolumes();
    }

    public String getVolumeCreationDate(String volumeName) throws IOException {
        String command = "docker inspect --format '{{.CreatedAt}}' " + volumeName;

        ProcessBuilder processBuilder = new ProcessBuilder(command.split(" "));
        processBuilder.redirectErrorStream(true);
        Process process = processBuilder.start();

        int exitCode;
        try {
            exitCode = process.waitFor();
            if (exitCode != 0) {
                throw new IOException("Docker command failed with exit code " + exitCode);
            }
        } catch (InterruptedException e) {
            throw new IOException("Error while waiting for Docker process", e);
        }

        try (BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()))) {
            String creationDate = reader.readLine();
            if (creationDate != null && !creationDate.trim().isEmpty()) {
                return creationDate.trim();
            }
            return "Unknown";
        }
    }
    public static String getDockerVolumeSize(String volumeName) {
        try {
            ProcessBuilder builder = new ProcessBuilder(
                    "docker", "run", "--rm", "-v", volumeName + ":/data", "alpine", "du", "-s", "/data"
            );
            Process process = builder.start();

            BufferedReader reader = new BufferedReader(
                    new InputStreamReader(process.getInputStream())
            );

            String output = reader.readLine();
            if (output != null && output.contains("\t")) {
                String size = output.split("\t")[0];
                return size + " KB";
            } else {
                return "Unable to determine size";
            }
        } catch (Exception e) {
            e.printStackTrace();
            return "Error: " + e.getMessage();
        }
    }

    public List<DockerVolume> listAllVolumes() throws IOException {
        List<InspectVolumeResponse> inspectVolumesList = client.listVolumesCmd().exec().getVolumes();

        List<DockerVolume> volumes = new ArrayList<>();
        for (InspectVolumeResponse inspect : inspectVolumesList) {
            String volumeName = inspect.getName();
            String driver = inspect.getDriver();
            String mountPoint = inspect.getMountpoint();
            String creationDate = null;
            String size = getDockerVolumeSize(inspect.getName());

            System.out.println("Volume options: " +
                    inspect.getLabels());
            try {
                creationDate = getVolumeCreationDate(volumeName);
            } catch (IOException e) {
                System.out.println("Error fetching creation date for volume " + volumeName);
            }

            System.out.println("Volume options: " + inspect.getLabels());
            System.out.println("Creation Date: " + creationDate);
            System.out.println("Size: " + size);
            volumes.add(new DockerVolume(volumeName,driver,mountPoint, creationDate , size));
        }
        return volumes;
    }
    // create a new volume
    public CreateVolumeResponse createVolume(String name) {
        return client.createVolumeCmd()
                .withName(name)
                .exec();
    }


    //remove a volume
    public void removeVolume(String name) {
        client.removeVolumeCmd(name).exec();
    }


    public String cloneVolume(String sourceVolumeName, String targetVolumeName) {
        try {
            createVolume(targetVolumeName);

            ProcessBuilder copyProcessBuilder = new ProcessBuilder(
                    "docker", "run", "--rm",
                    "-v", sourceVolumeName + ":/from",
                    "-v", targetVolumeName + ":/to",
                    "alpine",
                    "sh", "-c",
                    "cp -a /from/. /to/"
            );

            Process copyProcess = copyProcessBuilder.start();
            int exitCode = copyProcess.waitFor();

            if (exitCode != 0) {
                return "Failed to clone volume: copy process exited with code " + exitCode;
            }

            return "Volume cloned successfully from " + sourceVolumeName + " to " + targetVolumeName;

        } catch (Exception e) {
            e.printStackTrace();
            return "Error cloning volume: " + e.getMessage();
        }
    }


    public String snapshotContainerWithVolume(String containerId) {
        String snapshotImageName = "snapshot-" + containerId + "-" + System.currentTimeMillis();

        try {
            List<String> volumeNames = getVolumesForContainer(containerId);

            if (volumeNames.isEmpty()) {
                return "No named volumes found for container: " + containerId;
            }

            String volumeName = volumeNames.get(0);
            String volumeBackupPath = "/tmp/" + volumeName + "-backup.tar.gz";

            client.commitCmd(containerId)
                    .withRepository(snapshotImageName)
                    .exec();

            ProcessBuilder backupBuilder = new ProcessBuilder(
                    "docker", "run", "--rm",
                    "-v", volumeName + ":/data",
                    "-v", "/tmp:/backup", // Save to host
                    "alpine",
                    "sh", "-c", "tar czf /backup/" + volumeName + "-backup.tar.gz -C /data ."
            );

            Process process = backupBuilder.start();
            int exitCode = process.waitFor();

            if (exitCode != 0) {
                throw new IOException("Volume backup failed");
            }

            return "Snapshot created: Image = " + snapshotImageName + ", Volume backup = " + volumeBackupPath;

        } catch (Exception e) {
            e.printStackTrace();
            return "Snapshot failed: " + e.getMessage();
        }
    }


    public List<String> getVolumesForContainer(String containerId) {
        List<String> volumeNames = new ArrayList<>();

        InspectContainerResponse containerInfo = client.inspectContainerCmd(containerId).exec();

        List<InspectContainerResponse.Mount> mounts = containerInfo.getMounts();

        for (InspectContainerResponse.Mount mount : mounts) {
            if (mount.getName() != null) {
                volumeNames.add(mount.getName());
            }

        }

        return volumeNames;
    }
}
