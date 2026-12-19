package com.briefready.repository;

import com.briefready.entity.ShareFeedback;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ShareFeedbackRepository extends JpaRepository<ShareFeedback, Long> {
    List<ShareFeedback> findByShare_IdOrderByCreatedAtDesc(Long shareId);

    Optional<ShareFeedback> findByIdAndShare_Id(Long id, Long shareId);
}