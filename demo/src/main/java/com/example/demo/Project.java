package com.example.demo;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
public class Project {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String titre;
    @Column(length = 1000)
    private String resume;
    private String porteurNom;
    private String emailInstitutionnel;
    private Double budgetEstime;
    private String statut;

    private Double note;
    private Double budgetAlloue;
    @Column(length = 1000)
    private String commentaires;

    @Lob
    @Column(name = "file_data")
    private byte[] fileData;
    private String fileName;
    private String fileType;
}