package com.mihou.task.config;

import com.mihou.task.models.Role;
import com.mihou.task.models.User;
import com.mihou.task.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initUsers(UserRepository users, PasswordEncoder passwordEncoder) {
        return args -> {
            String username = "testuser";
            if (users.findByUsername(username).isEmpty()) {
                User u = new User();
                u.setUsername(username);
                u.setEmail("testuser@example.com");
                u.setPassword(passwordEncoder.encode("test123"));
                u.setRole(Role.USER);
                users.save(u);
                System.out.println("Seeded test user '" + username + "' with password 'test123'.");
            }

            String managerUsername = "manager";
            if (users.findByUsername(managerUsername).isEmpty()) {
                User m = new User();
                m.setUsername(managerUsername);
                m.setEmail("manager@example.com");
                m.setPassword(passwordEncoder.encode("manager123"));
                m.setRole(Role.MANAGER);
                users.save(m);
                System.out.println("Seeded manager user '" + managerUsername + "' with password 'manager123'.");
            }

            String adminUsername = "admin";
            if (users.findByUsername(adminUsername).isEmpty()) {
                User a = new User();
                a.setUsername(adminUsername);
                a.setEmail("admin@example.com");
                a.setPassword(passwordEncoder.encode("admin123"));
                a.setRole(Role.ADMIN);
                users.save(a);
                System.out.println("Seeded admin user '" + adminUsername + "' with password 'admin123'.");
            }
        };
    }
}
