package com.briefready.service;

import com.briefready.dto.AnalysisResponse;
import com.briefready.dto.AnalysisResponse.Deliverable;
import com.briefready.dto.GeneratedBrief;
import java.util.ArrayList;
import java.util.List;
import java.util.function.Function;
import org.springframework.stereotype.Service;

/** Turns an analysis into the editable project brief. No AI call and no database access. */
@Service
public class BriefGeneratorService {
    private static final String TBC = "To be confirmed";

    private static <T> List<T> safe(List<T> list) {
        return list == null ? List.of() : list;
    }

    private static String bullets(List<String> items) {
        if (items == null || items.isEmpty()) return TBC;
        return String.join("\n", items.stream().map(s -> "- " + s).toList());
    }

    private static <T> String bullets(List<T> items, Function<T, String> text) {
        if (items == null || items.isEmpty()) return TBC;
        return String.join("\n", items.stream().map(i -> "- " + text.apply(i)).toList());
    }

    public GeneratedBrief generate(AnalysisResponse a) {
        List<GeneratedBrief.Section> s = new ArrayList<>();
        s.add(new GeneratedBrief.Section("objectives", "Project Objectives", bullets(a.objectives())));
        s.add(new GeneratedBrief.Section("users", "Target Users", bullets(a.targetUsers())));
        s.add(new GeneratedBrief.Section("functional", "Confirmed Functional Requirements",
                bullets(safe(a.confirmedRequirements()), c -> c.title()
                        + (c.description() == null || c.description().isBlank() ? "" : " - " + c.description()))));
        s.add(new GeneratedBrief.Section("nonfunctional", "Confirmed Non-Functional Requirements",
                bullets(a.nonFunctionalRequirements())));
        s.add(new GeneratedBrief.Section("deliverables", "Deliverables",
                bullets(safe(a.deliverables()), Deliverable::title)));
        s.add(new GeneratedBrief.Section("constraints", "Project Constraints", bullets(a.constraints())));
        s.add(new GeneratedBrief.Section("responsibilities", "Responsibilities", bullets(a.responsibilities())));
        s.add(new GeneratedBrief.Section("timeline", "Timeline and Deadlines", bullets(a.timeline())));
        s.add(new GeneratedBrief.Section("unclear", "Unclear Requirements",
                bullets(safe(a.unclearRequirements()), u -> u.title()
                        + (u.originalPhrase() == null || u.originalPhrase().isBlank()
                                ? "" : " (original: \"" + u.originalPhrase() + "\")")
                        + " - " + u.reason())));
        s.add(new GeneratedBrief.Section("missing", "Missing Information",
                bullets(safe(a.missingRequirements()), m -> m.title() + " - " + TBC)));
        s.add(new GeneratedBrief.Section("conflicts", "Conflicts for Human Review",
                safe(a.contradictions()).isEmpty() ? "None identified"
                        : bullets(a.contradictions(), c -> c.title() + " - " + c.description())));
        s.add(new GeneratedBrief.Section("pending", "Pending Client Decisions", bullets(a.pendingDecisions())));

        String overview = a.projectOverview() == null || a.projectOverview().isBlank() ? TBC : a.projectOverview();
        String title = a.projectTitle() == null || a.projectTitle().isBlank() ? "Untitled Project" : a.projectTitle();
        return new GeneratedBrief(null, title, overview, s, null);
    }
}