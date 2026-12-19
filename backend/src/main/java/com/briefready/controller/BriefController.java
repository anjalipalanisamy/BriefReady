package com.briefready.controller;

import com.briefready.dto.AnalysisResponse;
import com.briefready.dto.GeneratedBrief;
import com.briefready.service.BriefGeneratorService;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/brief")
public class BriefController {
    private final BriefGeneratorService generator;

    public BriefController(BriefGeneratorService generator) {
        this.generator = generator;
    }

    @PostMapping("/generate")
    public GeneratedBrief generate(@RequestBody AnalysisResponse analysis) {
        return generator.generate(analysis);
    }
}