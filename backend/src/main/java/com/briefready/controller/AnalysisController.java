package com.briefready.controller;

import com.briefready.dto.AnalysisRequest;
import com.briefready.dto.AnalysisResponse;
import com.briefready.service.AnalysisService;
import com.briefready.service.QuestionService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/analysis")
public class AnalysisController {
    private final AnalysisService analysisService;
    private final QuestionService questionService;

    public AnalysisController(AnalysisService analysisService, QuestionService questionService) {
        this.analysisService = analysisService;
        this.questionService = questionService;
    }

    @PostMapping("/analyze")
    public AnalysisResponse analyze(@Valid @RequestBody AnalysisRequest body) {
        return analysisService.analyze(body.request().trim());
    }

    @PostMapping("/questions")
    public List<AnalysisResponse.Question> questions(@RequestBody AnalysisResponse analysis) {
        return questionService.build(analysis);
    }
}
