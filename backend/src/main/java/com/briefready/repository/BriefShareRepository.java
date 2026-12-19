package com.briefready.repository;

import com.briefready.entity.BriefShare;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BriefShareRepository extends JpaRepository<BriefShare, Long> {
    Optional<BriefShare> findByTokenHash(String tokenHash);

    List<BriefShare> findByBrief_IdOrderByCreatedAtDesc(Long briefId);

    List<BriefShare> findByBrief_IdAndActiveTrue(Long briefId);

    Optional<BriefShare> findByIdAndBrief_Id(Long id, Long briefId);
}