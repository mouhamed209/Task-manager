package com.mihou.task.controllers;

import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.mihou.task.dto.UserRequest;
import com.mihou.task.dto.UserResponse;
import com.mihou.task.service.AdminService;
import com.mihou.task.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {
    private final AdminService service;
    private final UserRepository userRepository;

    @DeleteMapping("/user/{id}")
    public void deleteUser(@PathVariable Long id) {
        service.deleteUser(id);
    }

    @DeleteMapping("/task/{id}")
    public void deleteTask(@PathVariable Long id) {
        service.deleteTask(id);
    }

    @GetMapping("/users")
    public List<UserResponse> getAllUsers() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        Long id = userRepository.findByUsername(username).orElseThrow().getId();
        return service.getAllUsers(id);
    }

    @PostMapping("/user")
    public void createUser(@RequestBody UserRequest userRequest) {
        service.createUser(userRequest);
    }

    @GetMapping("/tasks")
    public List<com.mihou.task.dto.TaskResponse> getAllTasks() {
        return service.getAllTasks();
    }

    @PutMapping("/tasks/{id}")
    public void updateTask(@PathVariable Long id, @RequestBody com.mihou.task.dto.TaskRequest taskRequest) {
        service.updateTask(id, taskRequest);
    }

}
