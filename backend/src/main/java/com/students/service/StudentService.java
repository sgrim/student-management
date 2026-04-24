package com.students.service;

import com.students.dto.StudentRequestDTO;
import com.students.dto.StudentResponseDTO;

import java.util.List;

public interface StudentService {

    List<StudentResponseDTO> findAll();

    List<StudentResponseDTO> search(String query);

    StudentResponseDTO findById(Long id);

    StudentResponseDTO create(StudentRequestDTO request);

    StudentResponseDTO update(Long id, StudentRequestDTO request);

    void delete(Long id);

    long countActive();
}
