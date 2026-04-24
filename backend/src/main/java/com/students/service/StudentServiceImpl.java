package com.students.service;

import com.students.dto.StudentRequestDTO;
import com.students.dto.StudentResponseDTO;
import com.students.dto.StudentSummaryProjection;
import com.students.entity.Student;
import com.students.exception.DuplicateEmailException;
import com.students.exception.StudentNotFoundException;
import com.students.mapper.StudentMapper;
import com.students.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class StudentServiceImpl implements StudentService {

    private final StudentRepository studentRepository;
    private final StudentMapper studentMapper;

    @Override
    public List<StudentResponseDTO> findAll() {
        log.info("Fetching all students (projection query)");
        List<StudentSummaryProjection> projections = studentRepository.findAllSummary();
        return studentMapper.projectionsToResponseDTOList(projections);
    }

    @Override
    public List<StudentResponseDTO> search(String query) {
        log.info("Searching students with query: {}", query);
        List<StudentSummaryProjection> projections = studentRepository.searchByNameOrEmail(query);
        return studentMapper.projectionsToResponseDTOList(projections);
    }

    @Override
    public StudentResponseDTO findById(Long id) {
        log.info("Fetching student with id: {}", id);
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new StudentNotFoundException(id));
        return studentMapper.toResponseDTO(student);
    }

    @Override
    @Transactional
    public StudentResponseDTO create(StudentRequestDTO request) {
        log.info("Creating student with email: {}", request.getEmail());

        if (studentRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateEmailException(request.getEmail());
        }

        Student student = studentMapper.toEntity(request);
        Student saved = studentRepository.save(student);
        log.info("Student created successfully with id: {}", saved.getId());

        return studentMapper.toResponseDTO(saved);
    }

    @Override
    @Transactional
    public StudentResponseDTO update(Long id, StudentRequestDTO request) {
        log.info("Updating student with id: {}", id);

        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new StudentNotFoundException(id));

        if (studentRepository.existsByEmailAndIdNot(request.getEmail(), id)) {
            throw new DuplicateEmailException(request.getEmail());
        }

        studentMapper.updateEntityFromDTO(request, student);
        Student updated = studentRepository.save(student);
        log.info("Student updated successfully with id: {}", updated.getId());

        return studentMapper.toResponseDTO(updated);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        log.info("Deleting student with id: {}", id);

        if (!studentRepository.existsById(id)) {
            throw new StudentNotFoundException(id);
        }

        studentRepository.deleteById(id);
        log.info("Student deleted successfully with id: {}", id);
    }

    @Override
    public long countActive() {
        return studentRepository.countByStatus(Student.StudentStatus.ACTIVE);
    }
}
