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
import java.util.List;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.web.filter.OncePerRequestFilter;

/** Reads "Authorization: Bearer <token>", checks it, and sets the user's id as the principal. */
public class JwtAuthFilter extends OncePerRequestFilter {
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
                SecurityContextHolder.clearContext();
            }
        }
        chain.doFilter(request, response);
    }
}