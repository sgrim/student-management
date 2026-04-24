package com.students.mapper;

import com.students.dto.StudentRequestDTO;
import com.students.dto.StudentResponseDTO;
import com.students.dto.StudentSummaryProjection;
import com.students.entity.Student;
import org.mapstruct.*;

import java.util.List;

@Mapper(
        componentModel = "spring",
        nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE
)
public interface StudentMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "status", defaultValue = "ACTIVE")
    Student toEntity(StudentRequestDTO dto);

    @Mapping(target = "fullName", expression = "java(student.getFirstName() + \" \" + student.getLastName())")
    StudentResponseDTO toResponseDTO(Student student);

    List<StudentResponseDTO> toResponseDTOList(List<Student> students);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    void updateEntityFromDTO(StudentRequestDTO dto, @MappingTarget Student student);

    @Mapping(target = "fullName", expression = "java(projection.getFirstName() + \" \" + projection.getLastName())")
    StudentResponseDTO projectionToResponseDTO(StudentSummaryProjection projection);

    default List<StudentResponseDTO> projectionsToResponseDTOList(List<StudentSummaryProjection> projections) {
        return projections.stream()
                .map(this::projectionToResponseDTO)
                .toList();
    }
}
