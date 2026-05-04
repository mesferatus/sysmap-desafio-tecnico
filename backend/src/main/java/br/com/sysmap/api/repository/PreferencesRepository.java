package br.com.sysmap.api.repository;

import br.com.sysmap.api.entity.Preferences;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PreferencesRepository extends JpaRepository<Preferences, UUID> {

    List<Preferences> findByUserId(UUID userId);

    void deleteByUserId(UUID userId);
}

