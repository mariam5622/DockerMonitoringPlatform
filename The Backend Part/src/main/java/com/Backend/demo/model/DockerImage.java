package com.Backend.demo.model;

import java.util.Date;

public class DockerImage {


    String ImageId;
    String ImageName;
    String ImageTag;
    Date CreatedTime;
    Date UpdatedTime;
    String ImageSize;
    String ImageStatus;

    public DockerImage() {
    }

    public DockerImage(String imageId, String imageName, String imageTag, Date createdTime, Date updatedTime, String imageSize, String imageStatus) {
        ImageId = imageId;
        ImageName = imageName;
        ImageTag = imageTag;
        CreatedTime = createdTime;
        UpdatedTime = updatedTime;
        ImageSize = imageSize;
        ImageStatus = imageStatus;
    }

    public String getImageId() {
        return ImageId;
    }

    public void setImageId(String imageId) {
        ImageId = imageId;
    }

    public String getImageName() {
        return ImageName;
    }

    public void setImageName(String imageName) {
        ImageName = imageName;
    }

    public String getImageTag() {
        return ImageTag;
    }

    public void setImageTag(String imageTag) {
        ImageTag = imageTag;
    }

    public Date getCreatedTime() {
        return CreatedTime;
    }

    public void setCreatedTime(Date createdTime) {
        CreatedTime = createdTime;
    }

    public Date getUpdatedTime() {
        return UpdatedTime;
    }

    public void setUpdatedTime(Date updatedTime) {
        UpdatedTime = updatedTime;
    }

    public String getImageSize() {
        return ImageSize;
    }

    public void setImageSize(String imageSize) {
        ImageSize = imageSize;
    }

    public String getImageStatus() {
        return ImageStatus;
    }

    public void setImageStatus(String imageStatus) {
        ImageStatus = imageStatus;
    }
}
