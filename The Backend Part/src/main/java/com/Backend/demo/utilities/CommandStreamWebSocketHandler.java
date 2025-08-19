package com.Backend.demo.utilities;

import org.springframework.stereotype.Component;
import org.springframework.web.socket.*;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.io.*;
import java.nio.file.*;

@Component
public class CommandStreamWebSocketHandler extends TextWebSocketHandler {

    private static final String WORKING_DIR_ATTR = "workingDir";

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        // Initialize working directory for each session to user home
        session.getAttributes().put(WORKING_DIR_ATTR, Paths.get(System.getProperty("user.home")));
        sendPrompt(session);
    }

    @Override
    public void handleTextMessage(WebSocketSession session, TextMessage message) {
        String rawCommand = message.getPayload().trim();

        try {
            Path workingDir = (Path) session.getAttributes().get(WORKING_DIR_ATTR);

            if (rawCommand.startsWith("cd ")) {
                String targetDir = rawCommand.substring(3).trim();

                Path newPath = workingDir.resolve(targetDir).normalize();

                if (Files.exists(newPath) && Files.isDirectory(newPath)) {
                    session.getAttributes().put(WORKING_DIR_ATTR, newPath);
                    sendMessage(session, "Directory changed to: " + newPath.toString());
                } else {
                    sendMessage(session, "The system cannot find the path specified: " + targetDir);
                }
                sendPrompt(session);
                return;
            }

            boolean isWindows = System.getProperty("os.name").toLowerCase().contains("win");

            String[] fullCommand = isWindows
                    ? new String[] {"cmd.exe", "/c", rawCommand}
                    : new String[] {"sh", "-c", rawCommand};

            ProcessBuilder builder = new ProcessBuilder(fullCommand);
            builder.directory(workingDir.toFile());
            builder.redirectErrorStream(true);

            Process process = builder.start();

            BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()));

            String line;
            while ((line = reader.readLine()) != null && session.isOpen()) {
                sendMessage(session, line);
            }

            process.waitFor();

            sendMessage(session, "Command finished");
            sendPrompt(session);

        } catch (Exception e) {
            try {
                sendMessage(session, "Error: " + e.getMessage());
                sendPrompt(session);
            } catch (IOException ioException) {
                ioException.printStackTrace();
            }
        }
    }

    private void sendMessage(WebSocketSession session, String message) throws IOException {
        if (session.isOpen()) {
            session.sendMessage(new TextMessage(message));
        }
    }

    private void sendPrompt(WebSocketSession session) {
        try {
            Path workingDir = (Path) session.getAttributes().get(WORKING_DIR_ATTR);
            sendMessage(session, workingDir.toString() + ">");
        } catch (IOException e) {
            e.printStackTrace();
        }
    }
}
