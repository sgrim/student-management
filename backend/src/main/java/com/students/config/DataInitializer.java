package com.students.config;

import com.students.entity.Student;
import com.students.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDate;
import java.util.List;

@Configuration
@RequiredArgsConstructor
@Slf4j
public class DataInitializer {

    @Bean
    CommandLineRunner initData(StudentRepository repository) {
        return args -> {
            log.info("Seeding sample student data...");

            List<Student> students = List.of(
                Student.builder()
                    .firstName("Carlos").lastName("García")
                    .email("carlos.garcia@university.edu")
                    .phone("+573001234567").program("Computer Science")
                    .semester(5).gpa(4.2)
                    .birthDate(LocalDate.of(2001, 3, 15))
                    .status(Student.StudentStatus.ACTIVE).build(),

                Student.builder()
                    .firstName("María").lastName("Rodríguez")
                    .email("maria.rodriguez@university.edu")
                    .phone("+573009876543").program("Software Engineering")
                    .semester(7).gpa(4.8)
                    .birthDate(LocalDate.of(1999, 7, 22))
                    .status(Student.StudentStatus.ACTIVE).build(),

                Student.builder()
                    .firstName("Andrés").lastName("López")
                    .email("andres.lopez@university.edu")
                    .phone("+573005551234").program("Data Science")
                    .semester(3).gpa(3.9)
                    .birthDate(LocalDate.of(2002, 11, 5))
                    .status(Student.StudentStatus.ACTIVE).build(),

                Student.builder()
                    .firstName("Laura").lastName("Martínez")
                    .email("laura.martinez@university.edu")
                    .phone("+573007654321").program("Computer Science")
                    .semester(9).gpa(4.5)
                    .birthDate(LocalDate.of(1998, 4, 18))
                    .status(Student.StudentStatus.GRADUATED).build(),

                Student.builder()
                    .firstName("Diego").lastName("Hernández")
                    .email("diego.hernandez@university.edu")
                    .phone("+573002223344").program("Cybersecurity")
                    .semester(6).gpa(3.7)
                    .birthDate(LocalDate.of(2000, 9, 30))
                    .status(Student.StudentStatus.ACTIVE).build()
            );

            repository.saveAll(students);
            log.info("Seeded {} sample students.", students.size());
        };
    }
}
