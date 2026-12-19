package com.briefready.repository;

import com.briefready.entity.ProjectEstimate;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProjectEstimateRepository extends JpaRepository<ProjectEstimate, Long> {
    Optional<ProjectEstimate> findByBrief_Id(Long briefId);
}