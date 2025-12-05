package com.mihou.task.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.mihou.task.dto.UserRequest;
import com.mihou.task.dto.UserResponse;
import com.mihou.task.models.User;
import com.mihou.task.models.Role;
import com.mihou.task.repository.TaskRepository;
import com.mihou.task.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AdminService {
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder encoder;

    public void deleteTask(Long id) {
        taskRepository.deleteById(id);
    }

    public void deleteUser(Long id) {
        userRepository.deleteById(id);
    }

    private Role mapToRole(UserRequest userRequest) {
        if (userRequest.getRole().equals("ADMIN")) {
            return Role.ADMIN;
        } else if (userRequest.getRole().equals("MANAGER")) {
            return Role.MANAGER;
        } else {
            return Role.USER;
        }
    }

    private User mapToUser(UserRequest userRequest) {
        User user = new User();
        user.setUsername(userRequest.getUsername());
        user.setEmail(userRequest.getEmail());
        user.setPassword(encoder.encode(userRequest.getPassword()));
        user.setRole(mapToRole(userRequest));

        return user;
    }

    private UserResponse mapToUserResponse(User user) {
        UserResponse userResponse = new UserResponse();

        userResponse.setId(user.getId());
        userResponse.setUsername(user.getUsername());
        userResponse.setEmail(user.getEmail());
        userResponse.setRole(user.getRole().toString());
        return userResponse;
    }

    public void createUser(UserRequest userRequest) {
        if (userRepository.existsByUsername(userRequest.getUsername())) {
            throw new IllegalArgumentException("Username already exists");
        }
        if (userRepository.existsByEmail(userRequest.getEmail())) {
            throw new IllegalArgumentException("Email already exists");
        }
        userRepository.save(mapToUser(userRequest));
    }

    public List<UserResponse> getAllUsers(Long id) {

        return userRepository.findAllByIdNot(id).stream().map(user -> mapToUserResponse(user))
                .collect(Collectors.toList());
    }

    public List<com.mihou.task.dto.TaskResponse> getAllTasks() {
        return taskRepository.findAll().stream().map(task -> new com.mihou.task.dto.TaskResponse(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                task.isCompleted(),
                task.getUser().getUsername())).collect(Collectors.toList());
    }

    public void updateTask(Long id, com.mihou.task.dto.TaskRequest taskRequest) {
        com.mihou.task.models.Task task = taskRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Task not found"));
        task.setTitle(taskRequest.getTitle());
        task.setDescription(taskRequest.getDescription());
        task.setCompleted(Boolean.TRUE.equals(taskRequest.getCompleted()));
        taskRepository.save(task);
    }

}
