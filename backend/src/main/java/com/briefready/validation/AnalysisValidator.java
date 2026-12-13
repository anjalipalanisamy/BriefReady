package com.briefready.validation;

import com.briefready.dto.AnalysisResponse;
import com.briefready.dto.AnalysisResponse.*;
import com.briefready.exception.AiServiceException;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

/** Validates Gemini output: required fields, enum values, and evidence that really appears in the request. */
@Component
public class AnalysisValidator {

    public static String norm(String s) {
        if (s == null) return "";
        return s.toLowerCase()
                .replaceAll("[\"'\u201c\u201d\u2018\u2019`]", "")
                .replaceAll("\\s+", " ")
                .trim();
    }

    private static boolean blank(String s) { return s == null || s.isBlank(); }

    private static <T> List<T> safe(List<T> l) { return l == null ? List.of() : l; }

    private static List<String> strings(List<String> l) {
        List<String> out = new ArrayList<>();
        for (String s : safe(l)) if (!blank(s) && !out.contains(s.trim())) out.add(s.trim());
        return out;
    }

    public AnalysisResponse validateAndClean(AnalysisResponse r, String original) {
        if (r == null) {
            throw new AiServiceException(HttpStatus.BAD_GATEWAY, "The AI returned an invalid analysis. Please try again.");
        }
        String normOriginal = norm(original);
        List<String> pending = new ArrayList<>(strings(r.pendingDecisions()));

        List<Confirmed> confirmed = new ArrayList<>();
        List<Unclear> unclear = new ArrayList<>();
        for (Unclear u : safe(r.unclearRequirements())) {
            if (u == null || blank(u.title())) continue;
            unclear.add(new Unclear(u.title().trim(), u.originalPhrase() == null ? "" : u.originalPhrase().trim(),
                    blank(u.reason()) ? "The meaning or scope is not specific." : u.reason().trim(),
                    blank(u.question()) ? "Can you explain what you mean by \"" + u.title().trim() + "\"?" : u.question().trim(),
                    "UNCLEAR"));
        }
        for (Confirmed c : safe(r.confirmedRequirements())) {
            if (c == null || blank(c.title())) continue;
            if (!blank(c.evidence()) && normOriginal.contains(norm(c.evidence()))) {
                confirmed.add(new Confirmed(c.title().trim(), blank(c.description()) ? "" : c.description().trim(),
                        c.evidence().trim(), "CONFIRMED"));
            } else {
                // Evidence not found in the original text -> never present it as confirmed.
                unclear.add(new Unclear(c.title().trim(), blank(c.evidence()) ? "" : c.evidence().trim(),
                        "The supporting phrase could not be matched to the original request, so this item needs human review.",
                        "Can you confirm that the project should include: " + c.title().trim() + "?", "UNCLEAR"));
            }
        }

        List<Missing> missing = new ArrayList<>();
        for (Missing m : safe(r.missingRequirements())) {
            if (m == null || blank(m.title())) continue;
            missing.add(new Missing(m.title().trim(),
                    blank(m.reason()) ? "This information has not been provided." : m.reason().trim(),
                    blank(m.question()) ? "Can you provide details about: " + m.title().trim() + "?" : m.question().trim(),
                    "MISSING"));
        }

        List<Contradiction> contradictions = new ArrayList<>();
        for (Contradiction c : safe(r.contradictions())) {
            if (c == null || blank(c.title())) continue;
            contradictions.add(new Contradiction(c.title().trim(), blank(c.description()) ? "" : c.description().trim(),
                    blank(c.question()) ? "Which of the conflicting statements should apply?" : c.question().trim()));
        }

        List<Deliverable> deliverables = new ArrayList<>();
        Set<String> seen = new HashSet<>();
        for (Deliverable d : safe(r.deliverables())) {
            if (d == null || blank(d.title()) || blank(d.source())) continue;
            if (!normOriginal.contains(norm(d.source()))) continue; // unsupported -> dropped
            if (seen.add(norm(d.title()))) deliverables.add(new Deliverable(d.title().trim(), d.source().trim()));
        }

        List<Question> questions = new ArrayList<>();
        Set<String> seenQ = new HashSet<>();
        for (Question q : safe(r.clarificationQuestions())) {
            if (q == null || blank(q.question())) continue;
            String p = blank(q.priority()) ? "IMPORTANT" : q.priority().trim().toUpperCase();
            if (!p.equals("CRITICAL") && !p.equals("IMPORTANT") && !p.equals("OPTIONAL")) p = "IMPORTANT";
            if (seenQ.add(norm(q.question()))) questions.add(new Question(q.question().trim(), p));
        }

        for (Unclear u : unclear) if (!pending.contains(u.title())) pending.add(u.title());
        for (Missing m : missing) if (!pending.contains(m.title())) pending.add(m.title());
        for (Contradiction c : contradictions) {
            String s = "Conflict to resolve: " + c.title();
            if (!pending.contains(s)) pending.add(s);
        }

        boolean needsMore = r.needsMoreDetail() || (confirmed.isEmpty() && unclear.isEmpty());
        return new AnalysisResponse(
                blank(r.projectTitle()) ? "Untitled Project" : r.projectTitle().trim(),
                blank(r.projectOverview()) ? "To be confirmed" : r.projectOverview().trim(),
                blank(r.projectType()) ? "To be confirmed" : r.projectType().trim(),
                strings(r.objectives()), strings(r.targetUsers()), strings(r.nonFunctionalRequirements()),
                strings(r.constraints()), strings(r.responsibilities()), strings(r.timeline()),
                confirmed, unclear, missing, contradictions, questions, deliverables, pending,
                needsMore, blank(r.note()) ? null : r.note().trim());
    }
}
