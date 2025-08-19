package com.Backend.demo.utilities;

import com.Backend.demo.service.ResourceService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.util.Map;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.TimeUnit;
@Component
public class ResourceWebSocketHandler extends TextWebSocketHandler {
@Autowired
JwtUtil jwtUtil;
    private final ResourceService resourceService;
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(1);
    private final Map<WebSocketSession, ScheduledFuture<?>> sessionTasks = new java.util.concurrent.ConcurrentHashMap<>();

    @Autowired
    public ResourceWebSocketHandler(ResourceService resourceService) {
        this.resourceService = resourceService;
    }
    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        try {
            String query = session.getUri().getQuery();
            if (query != null && query.startsWith("token=")) {
                String token = query.substring("token=".length());
                String email = jwtUtil.extractEmail(token);
                boolean isValid = jwtUtil.validateToken(token, email);

                if (!isValid) {
                    session.close(CloseStatus.NOT_ACCEPTABLE);
                    return;
                }
            } else {
                session.close(CloseStatus.NOT_ACCEPTABLE);
                return;
            }

            session.sendMessage(new TextMessage("Authenticated"));

        } catch (Exception e) {
            e.printStackTrace();
            session.close(CloseStatus.NOT_ACCEPTABLE);
        }
    }



    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        ScheduledFuture<?> task = sessionTasks.remove(session);
        if (task != null) {
            task.cancel(true);
        }
    }

    @Override
    public void handleTransportError(WebSocketSession session, Throwable exception) {
        exception.printStackTrace();
    }
}
