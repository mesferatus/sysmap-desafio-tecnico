package br.com.sysmap.api.repository;

import br.com.sysmap.api.entity.ActivityType;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ActivityTypeRepository extends JpaRepository<ActivityType, UUID> {
}

