 package com.example.demo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/projects")
@CrossOrigin("*") 
public class ProjectController {

    @Autowired
    private ProjectRepository repository;

    @GetMapping
    public List<Project> getAll() {
        return repository.findAll();
    }

    @PostMapping
    public Project submitProject(
            @ModelAttribute Project p, 
            @RequestParam(value = "file", required = false) MultipartFile file) throws IOException {
        
        if (file != null && !file.isEmpty()) {
            p.setFileData(file.getBytes());
            p.setFileName(file.getOriginalFilename());
            p.setFileType(file.getContentType());
        }
        
        if (p.getStatut() == null) p.setStatut("Soumis");  
        return repository.save(p);
    }

    @PutMapping("/{id}/evaluate")
    public Project evaluate(@PathVariable Long id, @RequestBody Project evaluationData) {
        Project p = repository.findById(id).orElseThrow();
        p.setStatut(evaluationData.getStatut());
        p.setNote(evaluationData.getNote());
        p.setBudgetAlloue(evaluationData.getBudgetAlloue());
        p.setCommentaires(evaluationData.getCommentaires());
        return repository.save(p);
    }
}