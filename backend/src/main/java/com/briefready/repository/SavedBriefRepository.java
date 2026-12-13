package com.briefready.repository;

import com.briefready.dto.BriefSummary;
import com.briefready.entity.SavedBrief;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SavedBriefRepository extends JpaRepository<SavedBrief, Long> {

    @Query("select new com.briefready.dto.BriefSummary(b.id, b.title, b.createdAt, b.updatedAt) "
            + "from SavedBrief b where b.userId = :userId order by b.updatedAt desc")
    List<BriefSummary> findSummaries(@Param("userId") Long userId);

    Optional<SavedBrief> findByIdAndUserId(Long id, Long userId);
}