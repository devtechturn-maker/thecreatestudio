package in.thecreatestudio.backend.proposal;

import in.thecreatestudio.backend.common.ApiException;
import in.thecreatestudio.backend.common.ClientInfo;
import in.thecreatestudio.backend.config.AppProperties;
import in.thecreatestudio.backend.mail.MailService;
import in.thecreatestudio.backend.proposal.ProposalEvent.Actor;
import java.time.Year;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProposalService {

    public record SendResult(Proposal proposal, boolean emailSent, String emailError, String signingUrl) {}

    private final ProposalRepository proposals;
    private final ProposalEventRepository events;
    private final PdfService pdf;
    private final MailService mail;
    private final PaymentEntryRepository received;
    private final AppProperties props;

    ProposalService(ProposalRepository proposals, ProposalEventRepository events, PdfService pdf,
                    MailService mail, AppProperties props, PaymentEntryRepository received) {
        this.received = received;
        this.proposals = proposals;
        this.events = events;
        this.pdf = pdf;
        this.mail = mail;
        this.props = props;
    }

    // ------------------------------------------------------------------ admin

    @Transactional(readOnly = true)
    public Page<Proposal> list(ProposalStatus status, int page, int size) {
        PageRequest pr = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100));
        // Manual clients live on the Payments page, not in the proposals list.
        return status == null ? proposals.findByManualFalseOrderByCreatedAtDesc(pr) : proposals.findByManualFalseAndStatusOrderByCreatedAtDesc(status, pr);
    }

    @Transactional(readOnly = true)
    public Proposal get(UUID id) {
        return proposals.findById(id).orElseThrow(() -> ApiException.notFound("Proposal"));
    }

    @Transactional(readOnly = true)
    public List<ProposalEvent> history(UUID id) {
        return events.findByProposalIdOrderByCreatedAtAsc(id);
    }

    @Transactional
    public Proposal create(ProposalContent content, ClientInfo info) {
        // Validate before allocating a number so rejected requests don't leave gaps in the sequence.
        if (content.advancePaise() > content.amountPaise()) throw ApiException.badRequest("Advance cannot be more than the total amount.");
        String number = "TCS-" + Year.now(Proposal.BUSINESS_ZONE) + "-" + String.format("%04d", proposals.nextNumber());
        Proposal p = new Proposal(number);
        p.updateContent(content);
        proposals.save(p);
        log(p, "CREATED", Actor.ADMIN, info, null);
        return p;
    }

    @Transactional
    public Proposal createManual(ManualClient client, ClientInfo info) {
        String number = "CLT-" + Year.now(Proposal.BUSINESS_ZONE) + "-" + String.format("%04d", proposals.nextNumber());
        Proposal p = Proposal.manual(number, client);
        proposals.save(p);
        log(p, "CREATED", Actor.ADMIN, info, "Manual client (no proposal)");
        return p;
    }

    @Transactional
    public Proposal updateManual(UUID id, ManualClient client, long receivedPaise, ClientInfo info) {
        Proposal p = get(id);
        p.applyManual(client, receivedPaise);
        p.syncPaid(receivedPaise); // a new fee can complete or re-open the account
        log(p, "EDITED", Actor.ADMIN, info, null);
        return p;
    }

    @Transactional
    public Proposal update(UUID id, ProposalContent content, ClientInfo info) {
        Proposal p = get(id);
        boolean wasSigned = p.getOwnerSignature() != null;
        p.updateContent(content);
        log(p, "EDITED", Actor.ADMIN, info, wasSigned ? "Your signature was cleared because the content changed" : null);
        return p;
    }

    @Transactional
    public Proposal ownerSign(UUID id, String signerName, String signature, ClientInfo info) {
        Proposal p = get(id);
        p.ownerSign(signerName.trim(), SignatureImage.validate(signature), info);
        log(p, "OWNER_SIGNED", Actor.ADMIN, info, "Signed as " + signerName.trim());
        return p;
    }

    @Transactional
    public SendResult send(UUID id, ClientInfo info) {
        Proposal p = get(id);
        p.markSent();
        String url = signingUrl(p);
        MailService.Result mailed = emailProposal(p);
        log(p, "SENT", Actor.ADMIN, info, mailed.sent() ? "Emailed to " + p.getClientEmail() : "Email not sent: " + mailed.error());
        return new SendResult(p, mailed.sent(), mailed.error(), url);
    }

    /**
     * Emails the client again: the signing link while waiting, or the signed PDF afterwards.
     * noRollbackFor keeps the failed attempt in the audit trail.
     */
    @Transactional(noRollbackFor = ApiException.class)
    public boolean resendEmail(UUID id, ClientInfo info) {
        Proposal p = get(id);
        boolean signed = p.getStatus() == ProposalStatus.SIGNED || p.getStatus() == ProposalStatus.PAID;
        if (!signed && p.getStatus() != ProposalStatus.SENT && p.getStatus() != ProposalStatus.VIEWED) {
            throw ApiException.conflict("Send the proposal before emailing it.");
        }
        String problem = mail.configurationProblem();
        if (problem != null) {
            throw new ApiException(org.springframework.http.HttpStatus.SERVICE_UNAVAILABLE, "Email is not set up: " + problem);
        }
        MailService.Result mailed = signed ? emailSignedAgreement(p, List.of(p.getClientEmail())) : emailProposal(p);
        log(p, "EMAIL_RESENT", Actor.ADMIN, info,
                mailed.sent() ? "Emailed again to " + p.getClientEmail() : "Email failed: " + mailed.error());
        if (!mailed.sent()) throw new ApiException(org.springframework.http.HttpStatus.BAD_GATEWAY, mailed.error());
        return true;
    }

    /** Records that the admin shared the link through another channel (WhatsApp, email app, copy). */
    @Transactional
    public void recordShare(UUID id, String channel, ClientInfo info) {
        Proposal p = get(id);
        if (p.getStatus() == ProposalStatus.DRAFT || p.getStatus() == ProposalStatus.CANCELLED) {
            throw ApiException.conflict("Send the proposal before sharing its link.");
        }
        String label = switch (channel) {
            case "WHATSAPP" -> "Shared via WhatsApp";
            case "EMAIL_APP" -> "Shared via email app";
            case "COPY" -> "Link copied";
            default -> throw ApiException.badRequest("Unknown share channel.");
        };
        log(p, "LINK_SHARED", Actor.ADMIN, info, label);
    }

    public String mailProblem() {
        return mail.configurationProblem();
    }

    private MailService.Result emailProposal(Proposal p) {
        String url = signingUrl(p);
        String body = "<p>Hi " + MailService.esc(p.getClientName()) + ",</p>"
                + "<p>Thank you for the opportunity. Your proposal <b>" + MailService.esc(p.getTitle()) + "</b> ("
                + p.getNumber() + ") is ready for your review.</p>"
                + "<p>You can read the full scope and terms, download a PDF, and accept and sign online.</p>";
        String text = "Hi " + p.getClientName() + ",\n\nYour proposal \"" + p.getTitle() + "\" (" + p.getNumber()
                + ") is ready. Review and sign it here:\n" + url + "\n\n" + props.companyName();
        return mail.send(List.of(p.getClientEmail()), "Your proposal from " + props.companyName() + " — " + p.getTitle(),
                text, mail.layout("Your proposal is ready", body, "Review & Sign Proposal", url), null);
    }

    private MailService.Result emailSignedAgreement(Proposal p, List<String> to) {
        String url = signingUrl(p);
        String body = "<p>Hi " + MailService.esc(p.getClientName()) + ",</p>"
                + "<p>Thank you! <b>" + MailService.esc(p.getTitle()) + "</b> (" + p.getNumber()
                + ") has been signed by both parties. A copy of the signed agreement is attached.</p>"
                + "<p>The same link shows your payments and any amount due.</p>";
        String text = "Hi " + p.getClientName() + ",\n\n\"" + p.getTitle() + "\" (" + p.getNumber()
                + ") has been signed by both parties. The signed agreement is attached. You can also view it here:\n"
                + url + "\n\n" + props.companyName();
        return mail.send(to, "Signed: " + p.getTitle() + " (" + p.getNumber() + ")",
                text, mail.layout("Agreement signed", body, "View agreement", url),
                new MailService.Attachment(p.getNumber() + "-signed.pdf", p.getSignedPdf(), "application/pdf"));
    }

    @Transactional
    public Proposal cancel(UUID id, ClientInfo info) {
        Proposal p = proposals.findLockedById(id).orElseThrow(() -> ApiException.notFound("Proposal"));
        if (received.totalReceived(id) > 0) {
            throw ApiException.conflict("This proposal has payments. Cancel those payment entries first.");
        }
        p.cancel();
        log(p, "CANCELLED", Actor.ADMIN, info, null);
        return p;
    }

    @Transactional(readOnly = true)
    public byte[] pdfFor(UUID id) {
        Proposal p = get(id);
        if (p.isManual()) throw ApiException.badRequest("Manual clients have no proposal PDF.");
        return p.getSignedPdf() != null ? p.getSignedPdf() : pdf.render(p, history(id), false);
    }

    public String signingUrl(Proposal p) {
        return props.baseUrl() + "/sign/" + p.getPublicToken();
    }

    // ------------------------------------------------------------------ client (public token)

    @Transactional
    public Proposal openForClient(String token, ClientInfo info) {
        Proposal p = byToken(token);
        if (p.markViewed()) log(p, "VIEWED", Actor.CLIENT, info, "First opened by client");
        return p;
    }

    @Transactional
    public Proposal clientSign(String token, String signerName, String signature, boolean acceptTerms, ClientInfo info) {
        if (!acceptTerms) throw ApiException.badRequest("Please accept the terms and conditions to continue.");
        Proposal p = proposals.findLockedByPublicToken(token)
                .filter(x -> x.getStatus() != ProposalStatus.DRAFT && x.getStatus() != ProposalStatus.CANCELLED)
                .orElseThrow(() -> ApiException.notFound("Proposal"));
        p.clientSign(signerName.trim(), SignatureImage.validate(signature), info);
        log(p, "TERMS_ACCEPTED", Actor.CLIENT, info, "Accepted the terms and conditions");
        log(p, "CLIENT_SIGNED", Actor.CLIENT, info, "Signed as " + signerName.trim());

        byte[] finalPdf = pdf.render(p, history(p.getId()), true);
        p.attachSignedPdf(finalPdf);
        p.syncPaid(received.totalReceived(p.getId())); // money may have arrived before signing
        log(p, "AGREEMENT_SEALED", Actor.SYSTEM, null, "Signed PDF SHA-256 " + p.getSignedPdfHash().substring(0, 16) + "…");

        List<String> to = mail.fromAddress().isBlank()
                ? List.of(p.getClientEmail()) : List.of(p.getClientEmail(), mail.fromAddress());
        MailService.Result mailed = emailSignedAgreement(p, to);
        log(p, mailed.sent() ? "SIGNED_COPY_EMAILED" : "SIGNED_COPY_NOT_EMAILED", Actor.SYSTEM, null,
                mailed.sent() ? "Emailed to " + String.join(", ", to) : mailed.error());
        return p;
    }

    @Transactional(readOnly = true)
    public byte[] clientPdf(String token) {
        Proposal p = byToken(token);
        if (p.getSignedPdf() != null) return p.getSignedPdf();
        return pdf.render(p, List.of(), false);
    }

    @Transactional(readOnly = true)
    public Proposal byToken(String token) {
        if (token == null || token.length() < 20 || token.length() > 64) throw ApiException.notFound("Proposal");
        Proposal p = proposals.findByPublicToken(token).orElseThrow(() -> ApiException.notFound("Proposal"));
        // Drafts, cancelled proposals and manual clients are never visible through a client link.
        if (p.isManual() || p.getStatus() == ProposalStatus.DRAFT || p.getStatus() == ProposalStatus.CANCELLED) {
            throw ApiException.notFound("Proposal");
        }
        return p;
    }

    @Transactional
    public void logEvent(UUID proposalId, String type, Actor actor, ClientInfo info, String detail) {
        events.save(new ProposalEvent(proposalId, type, actor, info == null ? null : info.ip(),
                info == null ? null : info.userAgent(), detail));
    }

    private void log(Proposal p, String type, Actor actor, ClientInfo info, String detail) {
        logEvent(p.getId(), type, actor, info, detail);
    }
}
