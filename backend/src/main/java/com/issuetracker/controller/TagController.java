package com.issuetracker.controller;

import com.issuetracker.model.Tag;
import com.issuetracker.repository.TagRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/tags")
public class TagController {

    private final TagRepository tagRepository;

    public TagController(TagRepository tagRepository) {
        this.tagRepository = tagRepository;
    }

    @GetMapping
    public List<String> findAll() {
        return tagRepository.findAll().stream().map(Tag::getName).sorted().toList();
    }
}
