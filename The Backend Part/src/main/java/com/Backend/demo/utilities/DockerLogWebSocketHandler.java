package com.Backend.demo.utilities;

import com.github.dockerjava.api.async.ResultCallback;
import com.github.dockerjava.api.model.Frame;
import com.github.dockerjava.api.DockerClient;
import com.github.dockerjava.core.DefaultDockerClientConfig;
import com.github.dockerjava.core.DockerClientBuilder;
import com.github.dockerjava.core.DockerClientImpl;
import com.github.dockerjava.httpclient5.ApacheDockerHttpClient;
import com.github.dockerjava.transport.DockerHttpClient;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.*;

@Component
public class DockerLogWebSocketHandler implements WebSocketHandler {

    private final DockerClient client;

    public DockerLogWebSocketHandler() {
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
    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        try {
            String path = session.getUri().getPath();
            String containerId = path.substring(path.lastIndexOf('/') + 1);

            client.logContainerCmd(containerId)
                    .withStdOut(true)
                    .withStdErr(true)
                    .withFollowStream(true)
                    .exec(new ResultCallback.Adapter<Frame>() {
                        @Override
                        public void onNext(Frame frame) {
                            try {
                                if (session.isOpen()) {
                                    session.sendMessage(new TextMessage(new String(frame.getPayload())));
                                }
                            } catch (Exception e) {
                                e.printStackTrace();
                            }
                        }
                    });
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    @Override
    public void handleMessage(WebSocketSession session, WebSocketMessage<?> message) { }

    @Override
    public void handleTransportError(WebSocketSession session, Throwable exception) { }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus closeStatus) { }

    @Override
    public boolean supportsPartialMessages() {
        return false;
    }





}

