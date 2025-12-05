package com.mihou.task.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.mihou.task.dto.TaskRequest;
import com.mihou.task.dto.TaskResponse;
import com.mihou.task.models.Task;
import com.mihou.task.repository.TaskRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ManagerService {
   private final TaskRepository taskRepository;

   public List<TaskResponse> getAllTasks() {
      return taskRepository.findAll().stream().map(task -> new TaskResponse(
            task.getId(),
            task.getTitle(),
            task.getDescription(),
            task.isCompleted(),
            task.getUser().getUsername())).collect(Collectors.toList());
   }

   public TaskResponse getTaskById(Long id) {
      Task task = taskRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Task not found"));
      return new TaskResponse(
            task.getId(),
            task.getTitle(),
            task.getDescription(),
            task.isCompleted(),
            task.getUser().getUsername());
   }

   public void updateTaskUser(Long id, TaskRequest taskRequest) {
      Task task = taskRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Task not found"));
      task.setTitle(taskRequest.getTitle());
      task.setDescription(taskRequest.getDescription());
      task.setCompleted(Boolean.TRUE.equals(taskRequest.getCompleted()));
      taskRepository.save(task);

   }

   public void deleteTask(Long id) {
      taskRepository.deleteById(id);
   }
}
