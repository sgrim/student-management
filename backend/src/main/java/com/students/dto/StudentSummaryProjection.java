package com.students.dto;

import com.students.entity.Student;

/**
 * Projection interface for optimized student list queries.
 * Only fetches the fields needed for the list view, avoiding heavy data transfer.
 */
public interface StudentSummaryProjection {

    Long getId();
    String getFirstName();
    String getLastName();
    String getEmail();
    String getProgram();
    Integer getSemester();
    Double getGpa();
    Student.StudentStatus getStatus();

    default String getFullName() {
        return getFirstName() + " " + getLastName();
    }
}
