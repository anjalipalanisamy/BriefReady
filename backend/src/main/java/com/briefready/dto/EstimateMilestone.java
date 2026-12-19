package com.briefready.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;

/** Inputs: id, name, description, taskIds, manualDate. The server fills in date. */
public record EstimateMilestone(
        @Size(max = 40, message = "Milestone id is too long.")
        String id,

        @NotBlank(message = "Every milestone needs a name.")
        @Size(max = 150, message = "Milestone names must be 150 characters or fewer.")
        String name,

        @Size(max = 500, message = "Milestone descriptions must be 500 characters or fewer.")
        String description,

        @Size(max = 60, message = "A milestone has too many linked tasks.")
        List<String> taskIds,

        LocalDate manualDate,
        LocalDate date) {
}