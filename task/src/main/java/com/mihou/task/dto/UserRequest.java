package com.mihou.task.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
@AllArgsConstructor
@Getter
@Setter
@NoArgsConstructor
public class UserRequest {
    private String username;
    private String email;
    private String password;
    private String role;
}
