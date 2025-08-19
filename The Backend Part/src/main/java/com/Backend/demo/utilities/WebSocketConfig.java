////package com.Backend.demo.utilities;
////import org.springframework.beans.factory.annotation.Autowired;
////import org.springframework.context.annotation.Configuration;
////import org.springframework.web.socket.config.annotation.EnableWebSocket;
////import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
////import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;
////import org.springframework.web.socket.server.support.HttpSessionHandshakeInterceptor;
////
////@Configuration
////@EnableWebSocket
////public class WebSocketConfig implements WebSocketConfigurer {
////
////    private final DockerLogWebSocketHandler dockerLogWebSocketHandler;
////    private final ResourceWebSocketHandler resourceWebSocketHandler;
////
////    @Autowired
////    public WebSocketConfig(DockerLogWebSocketHandler dockerLogWebSocketHandler,
////                           ResourceWebSocketHandler resourceWebSocketHandler) {
////        this.dockerLogWebSocketHandler = dockerLogWebSocketHandler;
////        this.resourceWebSocketHandler = resourceWebSocketHandler;
////    }
////
////    @Override
////    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
////        registry.addHandler(dockerLogWebSocketHandler, "/ws/logs/{containerId}")
////                .addInterceptors(new HttpSessionHandshakeInterceptor())
////                .setAllowedOrigins("*");
////
////        registry.addHandler(resourceWebSocketHandler, "/ws/resources")
////                .setAllowedOrigins("*");
////    }
////}
//
//package com.Backend.demo.utilities;
//
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.context.annotation.Configuration;
//import org.springframework.security.core.userdetails.UserDetailsService;
//import org.springframework.web.socket.config.annotation.EnableWebSocket;
//import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
//import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;
//import org.springframework.web.socket.server.support.HttpSessionHandshakeInterceptor;
//
//@Configuration
//@EnableWebSocket
//public class WebSocketConfig implements WebSocketConfigurer {
//
//    private final DockerLogWebSocketHandler dockerLogWebSocketHandler;
//    private final ResourceWebSocketHandler resourceWebSocketHandler;
//    private final JwtUtil jwtUtil;
//    private final UserDetailsService userDetailsService;
//
//    @Autowired
//    public WebSocketConfig(DockerLogWebSocketHandler dockerLogWebSocketHandler,
//                           ResourceWebSocketHandler resourceWebSocketHandler,
//                           JwtUtil jwtUtil,
//                           UserDetailsService userDetailsService) {
//        this.dockerLogWebSocketHandler = dockerLogWebSocketHandler;
//        this.resourceWebSocketHandler = resourceWebSocketHandler;
//        this.jwtUtil = jwtUtil;
//        this.userDetailsService = userDetailsService;
//    }
//
//    @Override
//    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
//        registry.addHandler(dockerLogWebSocketHandler, "/ws/logs/{containerId}")
//                .addInterceptors(new HttpSessionHandshakeInterceptor())
//                .setAllowedOrigins("*");
//
//        registry.addHandler(resourceWebSocketHandler, "/ws/resources")
//                .addInterceptors(new JwtHandshakeInterceptor(jwtUtil, userDetailsService))  // add JWT interceptor here
//                .setAllowedOrigins("http://localhost:5173");
//    }
//}


package com.Backend.demo.utilities;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;
import org.springframework.web.socket.server.support.HttpSessionHandshakeInterceptor;

@Configuration
@EnableWebSocket
public class WebSocketConfig implements WebSocketConfigurer {

    private final DockerLogWebSocketHandler dockerLogWebSocketHandler;
    private final ResourceWebSocketHandler resourceWebSocketHandler;
    @Autowired
    private ComposeLogWebSocketHandler composeLogWebSocketHandler;

    @Autowired
    private CommandStreamWebSocketHandler commandStreamWebSocketHandler;
    @Autowired

    public WebSocketConfig(DockerLogWebSocketHandler dockerLogWebSocketHandler,
                           ResourceWebSocketHandler resourceWebSocketHandler) {
        this.dockerLogWebSocketHandler = dockerLogWebSocketHandler;
        this.resourceWebSocketHandler = resourceWebSocketHandler;
    }

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(dockerLogWebSocketHandler, "/ws/logs/{containerId}")
                .addInterceptors(new HttpSessionHandshakeInterceptor())
                .setAllowedOrigins("*");

        registry.addHandler(resourceWebSocketHandler, "/ws/resources")
                .setAllowedOrigins("*");


        registry.addHandler(composeLogWebSocketHandler, "/ws/compose/{filename}")
                .setAllowedOrigins("*");


        registry.addHandler(commandStreamWebSocketHandler, "/ws/command")
                .setAllowedOrigins("*");
    }
}