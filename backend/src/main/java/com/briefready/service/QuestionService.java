package com.briefready.service;

import com.briefready.dto.AnalysisResponse;
import com.briefready.dto.AnalysisResponse.*;
import com.briefready.validation.AnalysisValidator;
import java.util.*;
import org.springframework.stereotype.Service;

@Service
public class QuestionService {
    private static final List<String> ORDER = List.of("CRITICAL", "IMPORTANT", "OPTIONAL");

    public List<Question> build(AnalysisResponse a) {
        Map<String, Question> map = new LinkedHashMap<>();
        if (a == null) return List.of();
        if (a.contradictions() != null) for (Contradiction c : a.contradictions()) add(map, c.question(), "CRITICAL");
        if (a.clarificationQuestions() != null)
            for (Question q : a.clarificationQuestions()) add(map, q.question(), q.priority());
        if (a.missingRequirements() != null) for (Missing m : a.missingRequirements()) add(map, m.question(), "IMPORTANT");
        if (a.unclearRequirements() != null) for (Unclear u : a.unclearRequirements()) add(map, u.question(), "IMPORTANT");
        List<Question> out = new ArrayList<>(map.values());
        out.sort(Comparator.comparingInt(q -> ORDER.indexOf(q.priority())));
        return out;
    }

    private void add(Map<String, Question> map, String text, String priority) {
        if (text == null || text.isBlank()) return;
        String p = priority == null ? "IMPORTANT" : priority.toUpperCase();
        if (!ORDER.contains(p)) p = "IMPORTANT";
        map.putIfAbsent(AnalysisValidator.norm(text), new Question(text.trim(), p));
    }
}
