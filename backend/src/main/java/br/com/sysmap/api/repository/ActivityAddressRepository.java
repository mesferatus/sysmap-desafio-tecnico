package br.com.sysmap.api.repository;

import br.com.sysmap.api.entity.ActivityAddress;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ActivityAddressRepository extends JpaRepository<ActivityAddress, UUID> {

    Optional<ActivityAddress> findByActivityId(UUID activityId);
}

