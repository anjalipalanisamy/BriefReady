package com.briefready.repository;

import com.briefready.entity.EmailToken;
import com.briefready.entity.EmailTokenType;
import com.briefready.entity.User;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

public interface EmailTokenRepository extends JpaRepository<EmailToken, Long> {
    Optional<EmailToken> findByTokenHashAndType(String tokenHash, EmailTokenType type);

    @Modifying
    @Transactional
    @Query("delete from EmailToken t where t.user = :user and t.type = :type")
    void deleteByUserAndType(@Param("user") User user, @Param("type") EmailTokenType type);
}