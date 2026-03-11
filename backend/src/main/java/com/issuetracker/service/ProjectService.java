package com.issuetracker.service;

import com.issuetracker.dto.ProjectDto;
import com.issuetracker.dto.ProjectRequest;
import com.issuetracker.model.Project;
import com.issuetracker.model.User;
import com.issuetracker.repository.ProjectRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class ProjectService {

    private final ProjectRepository projectRepository;

    public ProjectService(ProjectRepository projectRepository) {
        this.projectRepository = projectRepository;
    }

    public Page<ProjectDto> findAll(Pageable pageable) {
        return projectRepository.findAll(pageable).map(ProjectDto::from);
    }

    public ProjectDto findById(Long id) {
        return ProjectDto.from(projectRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Project not found")));
    }

    public ProjectDto create(ProjectRequest request, User owner) {
        Project project = new Project(request.name(), owner);
        return ProjectDto.from(projectRepository.save(project));
    }

    public ProjectDto update(Long id, ProjectRequest request) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Project not found"));
        project.setName(request.name());
        return ProjectDto.from(projectRepository.save(project));
    }

    public void delete(Long id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Project not found"));
        projectRepository.delete(project);
    }
}
