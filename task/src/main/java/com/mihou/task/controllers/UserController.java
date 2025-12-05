package com.mihou.task.controllers;

import java.util.ArrayList;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.mihou.task.dto.TaskRequest;
import com.mihou.task.dto.TaskResponse;
import com.mihou.task.dto.UserRequest;
import com.mihou.task.models.Task;
import com.mihou.task.models.User;
import com.mihou.task.repository.UserRepository;
import com.mihou.task.service.UserService;
import com.mihou.task.repository.TaskRepository;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {
        private final UserService userService;
        private final TaskRepository taskRepository;
        private final UserRepository respository;

        @PostMapping("/create")
        public ResponseEntity<?> createTask(@RequestBody TaskRequest taskRequest) {
                Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
                String username = authentication.getName();
                Long id = respository.findByUsername(username).orElseThrow(() -> new RuntimeException("User not found"))
                                .getId();
                userService.createTask(id, taskRequest);
                return ResponseEntity.ok("User created successfully");
        }

        // @GetMapping("/tasks")
        // public ResponseEntity<?> getUserTasks(){
        // Authentication authentication =
        // SecurityContextHolder.getContext().getAuthentication();
        // String username = authentication.getName();
        // Long id = respository.findByUsername(username).orElseThrow(() -> new
        // RuntimeException("User not found")).getId();
        // return ResponseEntity.ok(userService.getTaskById(id) != null ?
        // userService.getTaskById(id) : "User has no tasks");
        // }
        @GetMapping("/tasks")
        public List<TaskResponse> getUserTasks() {
                Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
                String username = authentication.getName();
                Long id = respository.findByUsername(username).orElseThrow(() -> new RuntimeException("User not found"))
                                .getId();
                return userService.getAllTasks(id) != null ? userService.getAllTasks(id)
                                : new ArrayList<>(List.of(new TaskResponse(0L, "", "", Boolean.FALSE, "")));
        }

        @GetMapping("/tasks/{id}")
        public ResponseEntity<?> getTaskById(@PathVariable Long id) {
                Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
                String username = authentication.getName();
                Long userId = respository.findByUsername(username)
                                .orElseThrow(() -> new RuntimeException("User not found"))
                                .getId();
                return ResponseEntity.ok(
                                userService.getTaskById(id, userId) != null ? userService.getTaskById(id, userId)
                                                : "Task not found");
        }

        @DeleteMapping("/tasks/{id}")
        public ResponseEntity<?> deleteTask(@PathVariable Long id) {
                Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
                String username = authentication.getName();
                Long userId = respository.findByUsername(username)
                                .orElseThrow(() -> new RuntimeException("User not found"))
                                .getId();
                userService.deleteTask(id, userId);
                return ResponseEntity.ok("Task deleted successfully");
        }

        @PutMapping("/tasks/{id}")
        public ResponseEntity<?> updateTask(@PathVariable Long id, @RequestBody TaskRequest taskRequest) {
                Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
                String username = authentication.getName();
                Long userId = respository.findByUsername(username)
                                .orElseThrow(() -> new RuntimeException("User not found"))
                                .getId();
                userService.updateTask(id, userId, taskRequest);
                return ResponseEntity.ok("Task updated successfully");
        }

        @PatchMapping("/tasks/{id}/toggle")
        public void tagleTask(@PathVariable Long id) {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String username = auth.getName();
            User user = respository.findByUsernameAndTasks_Id(username, id)
                                .orElseThrow(() -> new RuntimeException("Task not found"));
            Task task = user.getTasks().stream().filter(t -> t.getId().equals(id)).findFirst()
                                .orElseThrow(() -> new RuntimeException("Task not found"));
            task.setCompleted(!task.isCompleted());
            taskRepository.save(task);

        }
}
