package in.thecreatestudio.backend.proposal;

import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

interface ProposalRepository extends JpaRepository<Proposal, UUID> {

    Optional<Proposal> findByPublicToken(String publicToken);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Proposal> findLockedById(UUID id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Proposal> findLockedByPublicToken(String publicToken);

    Page<Proposal> findByManualFalseOrderByCreatedAtDesc(Pageable pageable);

    Page<Proposal> findByManualFalseAndStatusOrderByCreatedAtDesc(ProposalStatus status, Pageable pageable);

    @Query(value = "select nextval('proposal_number_seq')", nativeQuery = true)
    long nextNumber();
}

interface ProposalEventRepository extends JpaRepository<ProposalEvent, UUID> {
    List<ProposalEvent> findByProposalIdOrderByCreatedAtAsc(UUID proposalId);
}
