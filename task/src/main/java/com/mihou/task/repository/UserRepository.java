package com.mihou.task.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.mihou.task.models.User;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);

    Optional<User> findByUsernameAndTasks_Id(String username, Long id);

    boolean existsByUsername(String username);

    boolean existsByEmail(String email);

    java.util.List<User> findAllByIdNot(Long id);
}
