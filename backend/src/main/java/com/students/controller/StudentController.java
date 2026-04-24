package com.students.controller;

import com.students.dto.ApiResponseDTO;
import com.students.dto.StudentRequestDTO;
import com.students.dto.StudentResponseDTO;
import com.students.service.StudentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/students")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = {"http://localhost:4200", "http://localhost:3000"})
public class StudentController {

    private final StudentService studentService;

    /**
     * GET /api/v1/students - List all students (uses projection for optimization)
     * GET /api/v1/students?search=query - Search students
     */
    @GetMapping
    public ResponseEntity<ApiResponseDTO<List<StudentResponseDTO>>> getAll(
            @RequestParam(required = false) String search) {

        List<StudentResponseDTO> students;

        if (search != null && !search.isBlank()) {
            students = studentService.search(search.trim());
        } else {
            students = studentService.findAll();
        }

        return ResponseEntity.ok(
                ApiResponseDTO.success(students, "Students retrieved successfully. Total: " + students.size())
        );
    }

    /**
     * GET /api/v1/students/{id} - Get student by ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponseDTO<StudentResponseDTO>> getById(@PathVariable Long id) {
        StudentResponseDTO student = studentService.findById(id);
        return ResponseEntity.ok(
                ApiResponseDTO.success(student, "Student retrieved successfully")
        );
    }

    /**
     * POST /api/v1/students - Create new student
     */
    @PostMapping
    public ResponseEntity<ApiResponseDTO<StudentResponseDTO>> create(
            @Valid @RequestBody StudentRequestDTO request) {

        StudentResponseDTO student = studentService.create(request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponseDTO.created(student, "Student created successfully"));
    }

    /**
     * PUT /api/v1/students/{id} - Update student
     */
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponseDTO<StudentResponseDTO>> update(
            @PathVariable Long id,
            @Valid @RequestBody StudentRequestDTO request) {

        StudentResponseDTO student = studentService.update(id, request);
        return ResponseEntity
                .status(HttpStatus.ACCEPTED)
                .body(ApiResponseDTO.accepted(student, "Student updated successfully"));
    }

    /**
     * DELETE /api/v1/students/{id} - Delete student
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponseDTO<Void>> delete(@PathVariable Long id) {
        studentService.delete(id);
        return ResponseEntity.ok(
                ApiResponseDTO.success(null, "Student deleted successfully")
        );
    }

    /**
     * GET /api/v1/students/stats/active-count - Count active students
     */
    @GetMapping("/stats/active-count")
    public ResponseEntity<ApiResponseDTO<Long>> countActive() {
        long count = studentService.countActive();
        return ResponseEntity.ok(
                ApiResponseDTO.success(count, "Active student count retrieved")
        );
    }
}
