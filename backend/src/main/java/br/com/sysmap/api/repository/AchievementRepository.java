package br.com.sysmap.api.repository;

import br.com.sysmap.api.entity.Achievement;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AchievementRepository extends JpaRepository<Achievement, UUID> {

    Optional<Achievement> findByCriterion(String criterion);
}

