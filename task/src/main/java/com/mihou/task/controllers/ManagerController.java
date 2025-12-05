package com.mihou.task.controllers;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.mihou.task.dto.TaskRequest;
import com.mihou.task.repository.TaskRepository;
import com.mihou.task.repository.UserRepository;
import com.mihou.task.service.ManagerService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/manager")
@RequiredArgsConstructor
public class ManagerController {
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final ManagerService managerService;

    @GetMapping("/tasks")
    public ResponseEntity<?> getTasks() {
        return ResponseEntity.ok(managerService.getAllTasks());
    }

    @GetMapping("/tasks/{id}")
    public ResponseEntity<?> getTaskById(@PathVariable Long id) {
        return ResponseEntity.ok(managerService.getTaskById(id));
    }

    @PutMapping("/tasks/{id}")
    public void updateTask(@PathVariable Long id, @RequestBody TaskRequest taskRequest) {

        managerService.updateTaskUser(id, taskRequest);
    }

    @DeleteMapping("/tasks/{id}")
    public void deleteTask(@PathVariable Long id) {
        managerService.deleteTask(id);
    }

}
