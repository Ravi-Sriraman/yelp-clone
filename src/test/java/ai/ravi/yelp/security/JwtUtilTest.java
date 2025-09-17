package ai.ravi.yelp.security;

import ai.ravi.yelp.config.JwtProperties;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collections;

import static org.junit.jupiter.api.Assertions.*;

class JwtUtilTest {

    private JwtUtil jwtUtil;
    private UserDetails userDetails;

    @BeforeEach
    void setUp() {
        JwtProperties jwtProperties = new JwtProperties();
        jwtProperties.setPrivateKeyFile("ed25519.private.pem");
        jwtProperties.setPublicKeyFile("ed25519.public.pem");
        jwtProperties.setExpiration(86400000L); // 24 hours

        jwtUtil = new JwtUtil(jwtProperties);
        jwtUtil.init();

        userDetails = new User(
                "test@example.com",
                "password",
                Collections.singletonList(new SimpleGrantedAuthority("ROLE_USER"))
        );
    }

    @Test
    void testGenerateAndValidateToken() {
        // Generate token
        String token = jwtUtil.generateToken(userDetails);
        assertNotNull(token);
        assertFalse(token.isEmpty());

        // Validate token
        assertTrue(jwtUtil.validateToken(token, userDetails));
        assertTrue(jwtUtil.isTokenValid(token));

        // Extract username
        String extractedUsername = jwtUtil.extractUsername(token);
        assertEquals("test@example.com", extractedUsername);
    }

    @Test
    void testTokenExpiration() {
        String token = jwtUtil.generateToken(userDetails);

        // Token should not be expired immediately
        assertNotNull(jwtUtil.extractExpiration(token));
        assertTrue(jwtUtil.extractExpiration(token).getTime() > System.currentTimeMillis());
    }

    @Test
    void testInvalidToken() {
        String invalidToken = "invalid.token.here";

        assertFalse(jwtUtil.isTokenValid(invalidToken));
        assertFalse(jwtUtil.validateToken(invalidToken, userDetails));
    }

    @Test
    void testTokenWithWrongUser() {
        String token = jwtUtil.generateToken(userDetails);

        UserDetails wrongUser = new User(
                "wrong@example.com",
                "password",
                Collections.singletonList(new SimpleGrantedAuthority("ROLE_USER"))
        );

        assertFalse(jwtUtil.validateToken(token, wrongUser));
    }
}