package com.mihou.task.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@AllArgsConstructor
@Builder
@NoArgsConstructor
@Getter
@Setter
public class TaskRequest {
    private String title;
    private String description;
    private Boolean completed;
    private Long user_id;

}
