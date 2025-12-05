package com.mihou.task.dto;

import lombok.AllArgsConstructor;
import lombok.Setter;
import lombok.Getter;

@Setter
@Getter
@AllArgsConstructor
public class TaskResponse {
    private Long id;
    private String title;

    private String description;
    private boolean completed;
    private String username;
}
