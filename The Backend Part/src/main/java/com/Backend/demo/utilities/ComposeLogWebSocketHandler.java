package com.Backend.demo.utilities;

import org.springframework.stereotype.Component;
import org.springframework.web.socket.*;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.List;
@Component
public class ComposeLogWebSocketHandler extends TextWebSocketHandler {

    @Override
    public void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        String filename = message.getPayload();
        String filepath = "C:\\tmp\\uploads\\" + filename;

        ProcessBuilder pb = new ProcessBuilder("docker-compose", "-f", filepath, "up", "-d");
        pb.redirectErrorStream(true);
        Process process = pb.start();

        try (BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()))) {
            String line;
            while ((line = reader.readLine()) != null && session.isOpen()) {
                session.sendMessage(new TextMessage(line));
            }
        }

        process.waitFor();
        session.sendMessage(new TextMessage("✅ Compose finished."));
    }
}
