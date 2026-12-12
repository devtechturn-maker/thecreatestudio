-- Monthly billing for manual clients (e.g. a retainer of ₹6,000 per month).
-- Each month's fee becomes due on the start day of that month, from billing_start until billing_end
-- (set when the admin stops billing). The billed total is calculated, not stored.

ALTER TABLE proposal ADD COLUMN monthly_fee_paise BIGINT CHECK (monthly_fee_paise > 0);
ALTER TABLE proposal ADD COLUMN billing_start DATE;
ALTER TABLE proposal ADD COLUMN billing_end DATE;

ALTER TABLE proposal ADD CONSTRAINT proposal_monthly_fields CHECK (
    (monthly_fee_paise IS NULL AND billing_start IS NULL AND billing_end IS NULL)
    OR (monthly_fee_paise IS NOT NULL AND billing_start IS NOT NULL AND manual)
);
ALTER TABLE proposal ADD CONSTRAINT proposal_billing_end_after_start CHECK (billing_end IS NULL OR billing_end >= billing_start);
