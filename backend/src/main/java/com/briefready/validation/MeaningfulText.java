package com.briefready.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;
import java.lang.annotation.*;

@Documented
@Constraint(validatedBy = MeaningfulTextValidator.class)
@Target({ElementType.FIELD, ElementType.PARAMETER, ElementType.RECORD_COMPONENT})
@Retention(RetentionPolicy.RUNTIME)
public @interface MeaningfulText {
    String message() default "Please enter a project description (it cannot be empty or only whitespace).";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}
