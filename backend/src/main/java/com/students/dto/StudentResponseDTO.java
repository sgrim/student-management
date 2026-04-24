package com.students.dto;

import com.students.entity.Student;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentResponseDTO {

    private Long id;
    private String firstName;
    private String lastName;
    private String fullName;
    private String email;
    private String phone;
    private String program;
    private Integer semester;
    private Double gpa;
    private LocalDate birthDate;
    private Student.StudentStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
