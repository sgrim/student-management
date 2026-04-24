package com.students.repository;

import com.students.dto.StudentSummaryProjection;
import com.students.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {

    boolean existsByEmail(String email);

    boolean existsByEmailAndIdNot(String email, Long id);

    Optional<Student> findByEmail(String email);

    /**
     * Optimized projection query - only fetches summary fields for list view.
     */
    @Query("SELECT s.id AS id, s.firstName AS firstName, s.lastName AS lastName, " +
           "s.email AS email, s.program AS program, s.semester AS semester, " +
           "s.gpa AS gpa, s.status AS status " +
           "FROM Student s ORDER BY s.lastName ASC, s.firstName ASC")
    List<StudentSummaryProjection> findAllSummary();

    /**
     * Search by name or email using projection.
     */
    @Query("SELECT s.id AS id, s.firstName AS firstName, s.lastName AS lastName, " +
           "s.email AS email, s.program AS program, s.semester AS semester, " +
           "s.gpa AS gpa, s.status AS status " +
           "FROM Student s WHERE LOWER(s.firstName) LIKE LOWER(CONCAT('%', :query, '%')) " +
           "OR LOWER(s.lastName) LIKE LOWER(CONCAT('%', :query, '%')) " +
           "OR LOWER(s.email) LIKE LOWER(CONCAT('%', :query, '%')) " +
           "ORDER BY s.lastName ASC")
    List<StudentSummaryProjection> searchByNameOrEmail(@Param("query") String query);

    /**
     * Find by program using projection.
     */
    @Query("SELECT s.id AS id, s.firstName AS firstName, s.lastName AS lastName, " +
           "s.email AS email, s.program AS program, s.semester AS semester, " +
           "s.gpa AS gpa, s.status AS status " +
           "FROM Student s WHERE s.program = :program ORDER BY s.lastName ASC")
    List<StudentSummaryProjection> findByProgramSummary(@Param("program") String program);

    long countByStatus(Student.StudentStatus status);
}
