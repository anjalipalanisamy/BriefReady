package com.briefready.config;

import com.briefready.repository.RevokedTokenRepository;
import com.briefready.repository.UserRepository;
import com.briefready.service.JwtService;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.web.filter.OncePerRequestFilter;

/** Reads "Authorization: Bearer <token>", checks it, and sets the user's id as the principal. */
public class JwtAuthFilter extends OncePerRequestFilter {
    private static final Logger log = LoggerFactory.getLogger(JwtAuthFilter.class);

    private final JwtService jwt;
    private final RevokedTokenRepository revoked;
    private final UserRepository users;

    public JwtAuthFilter(JwtService jwt, RevokedTokenRepository revoked, UserRepository users) {
        this.jwt = jwt;
        this.revoked = revoked;
        this.users = users;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            try {
                Claims claims = jwt.parse(header.substring(7).trim());
                Long userId = Long.valueOf(claims.getSubject());
                if (!revoked.existsById(claims.getId()) && users.existsById(userId)) {
                    UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                            userId, null, List.of(new SimpleGrantedAuthority("ROLE_USER")));
                    auth.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(auth);
                }
            } catch (JwtException | IllegalArgumentException e) {
                // Bad, tampered or expired token: continue as a logged-out visitor.
                SecurityContextHolder.clearContext();
            } catch (DataAccessException e) {
                // The database is temporarily unreachable. Do NOT pretend the login is invalid.
                log.error("Database error while checking the login token", e);
                SecurityContextHolder.clearContext();
                response.setStatus(HttpServletResponse.SC_SERVICE_UNAVAILABLE);
                response.setContentType("application/json");
                response.setCharacterEncoding(StandardCharsets.UTF_8.name());
                response.getWriter().write("{\"status\":503,\"message\":"
                        + "\"The server is busy right now. Please try again in a moment.\","
                        + "\"details\":[],\"timestamp\":\"" + Instant.now() + "\"}");
                return;
            }
        }
        chain.doFilter(request, response);
    }
}