package com.briefready.repository;

import com.briefready.entity.RiskAnalysis;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RiskAnalysisRepository extends JpaRepository<RiskAnalysis, Long> {
    Optional<RiskAnalysis> findByBrief_Id(Long briefId);
}