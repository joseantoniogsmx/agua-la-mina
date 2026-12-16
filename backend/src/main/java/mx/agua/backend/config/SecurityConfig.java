
package mx.agua.backend.config;

import mx.agua.backend.security.JwtAuthenticationFilter;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.http.HttpMethod;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    @Value("${app.cors.allowed-origins:http://localhost:5173}")
    private String allowedOrigins;

    public SecurityConfig(
            JwtAuthenticationFilter jwtAuthenticationFilter) {

        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // Configuracion CORS para permitir la comunicacion con React
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(
                Arrays.stream(allowedOrigins.split(","))
                        .map(String::trim)
                        .filter(origin -> !origin.isBlank())
                        .toList()
        );

        configuration.setAllowedMethods(
                List.of("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS")
        );

        configuration.setAllowedHeaders(
                List.of("*")
        );

        configuration.setAllowCredentials(false);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
                .cors(cors ->
                        cors.configurationSource(corsConfigurationSource())
                )

                .csrf(csrf ->
                        csrf.disable()
                )

                .sessionManagement(session ->
                        session.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        )
                )

                .authorizeHttpRequests(auth ->
                        auth
                                .requestMatchers(
                                        HttpMethod.OPTIONS, "/**"
                                ).permitAll()

                                .requestMatchers(
                                        "/auth/**"
                                ).permitAll()

                                // Administracion de usuarios
                                .requestMatchers(
                                        "/usuarios/**"
                                ).hasRole("ADMINISTRADOR")

                                // Consulta de productos para usuarios autenticados
                                .requestMatchers(
                                        HttpMethod.GET, "/productos/**"
                                ).authenticated()

                                // Administracion de productos exclusiva del administrador
                                .requestMatchers(
                                        HttpMethod.POST, "/productos/**"
                                ).hasRole("ADMINISTRADOR")

                                .requestMatchers(
                                        HttpMethod.PUT, "/productos/**"
                                ).hasRole("ADMINISTRADOR")

                                .requestMatchers(
                                        HttpMethod.PATCH, "/productos/**"
                                ).hasRole("ADMINISTRADOR")

                                .requestMatchers(
                                        HttpMethod.DELETE, "/productos/**"
                                ).hasRole("ADMINISTRADOR")

                                // Dashboard de operación para administración, caja y reparto.
                                .requestMatchers(HttpMethod.GET, "/dashboard")
                                .hasAnyRole("ADMINISTRADOR", "CAJERO", "REPARTIDOR")

                                // La meta diaria solo puede modificarla administración.
                                .requestMatchers(HttpMethod.PUT, "/dashboard/meta")
                                .hasRole("ADMINISTRADOR")

                                // Solo administración puede eliminar clientes
                                .requestMatchers(
                                        HttpMethod.DELETE, "/clientes/**"
                                ).hasRole("ADMINISTRADOR")

                                // Las demas rutas requieren autenticacion
                                .anyRequest().authenticated()
                )

                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }
}
