package com.briefready.repository;

import com.briefready.entity.BriefVersion;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BriefVersionRepository extends JpaRepository<BriefVersion, Long> {
    List<BriefVersion> findByBrief_IdOrderByVersionNumberDesc(Long briefId);

    Optional<BriefVersion> findFirstByBrief_IdOrderByVersionNumberDesc(Long briefId);

    Optional<BriefVersion> findByIdAndBrief_Id(Long id, Long briefId);
}