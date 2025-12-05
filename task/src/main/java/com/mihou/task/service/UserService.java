package com.mihou.task.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.mihou.task.dto.TaskRequest;
import com.mihou.task.dto.TaskResponse;
import com.mihou.task.models.Task;
import com.mihou.task.repository.TaskRepository;
import com.mihou.task.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserService {
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    public TaskResponse getTaskById(Long id, Long userId) {
        Task task = taskRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Task not found"));
        if (task.getUser().getId() != userId) {
            throw new IllegalArgumentException("Task does not belong to user");
        }
        return new TaskResponse(task.getId(), task.getTitle(), task.getDescription(), task.isCompleted(),
                task.getUser().getUsername());
    }

    public List<TaskResponse> getAllTasks(Long id) {
        List<Task> tasks = taskRepository.findByUserId(id);
        return tasks.stream().map(task -> new TaskResponse(task.getId(), task.getTitle(), task.getDescription(),
                task.isCompleted(), task.getUser().getUsername())).toList();
    }

    public TaskResponse createTask(Long id, TaskRequest task) {
        // taskRepository.save(task);

        Task newTask = new Task();
        newTask.setUser(userRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("User not found")));
        newTask.setTitle(task.getTitle());
        newTask.setDescription(task.getDescription());
        newTask.setCompleted(Boolean.TRUE.equals(task.getCompleted()));
        Task saved = taskRepository.save(newTask);
        return new TaskResponse(saved.getId(), saved.getTitle(), saved.getDescription(), saved.isCompleted(),
                saved.getUser().getUsername());
    }

    public TaskResponse updateTask(Long id, Long userId, TaskRequest task) {
        Task existingTask = taskRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Task not found"));
        if (existingTask.getUser().getId() != userId) {
            throw new IllegalArgumentException("Task does not belong to user");
        }
        existingTask.setTitle(task.getTitle());
        existingTask.setDescription(task.getDescription());
        existingTask.setCompleted(Boolean.TRUE.equals(task.getCompleted()));
        Task saved = taskRepository.save(existingTask);
        return new TaskResponse(saved.getId(), saved.getTitle(), saved.getDescription(), saved.isCompleted(),
                saved.getUser().getUsername());
    }

    public void deleteTask(Long id, Long userId) {
        Task task = taskRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Task not found"));
        if (task.getUser().getId() != userId) {
            throw new IllegalArgumentException("Task does not belong to user");
        }
        taskRepository.delete(task);
    }

}
