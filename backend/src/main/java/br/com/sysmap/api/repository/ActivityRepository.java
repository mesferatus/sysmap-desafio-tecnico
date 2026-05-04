package br.com.sysmap.api.repository;

import br.com.sysmap.api.entity.Activity;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ActivityRepository extends JpaRepository<Activity, UUID> {

    long countByCreatorId(UUID creatorId);

    long countByCreatorIdAndCompletedAtIsNotNull(UUID creatorId);

    List<Activity> findByCreatorId(UUID creatorId);
}

