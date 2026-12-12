-- Manual clients: work agreed without a proposal (e.g. friends and relatives). They are stored as
-- projects with manual = TRUE, start out "signed" so payments can be recorded straight away,
-- and never have signatures, a PDF or a client link.

ALTER TABLE proposal ADD COLUMN manual BOOLEAN NOT NULL DEFAULT FALSE;

-- Email is optional for manual clients only.
ALTER TABLE proposal ALTER COLUMN client_email DROP NOT NULL;
ALTER TABLE proposal ADD CONSTRAINT proposal_email_required CHECK (manual OR client_email IS NOT NULL);
