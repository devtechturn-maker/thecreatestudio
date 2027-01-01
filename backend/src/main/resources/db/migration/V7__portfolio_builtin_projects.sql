-- Moves the projects that were hard-coded in the website into portfolio_project, so the admin panel
-- and the Our Work page use one list. Projects already added in the admin panel are kept as they are.

ALTER TABLE portfolio_project
    ADD COLUMN slug         VARCHAR(80) UNIQUE,              -- readable ?project= link; the id is used when empty
    ADD COLUMN sort_order   INTEGER NOT NULL DEFAULT 100,    -- lower first, then newest first
    ADD COLUMN show_whole   BOOLEAN NOT NULL DEFAULT FALSE,  -- logos: show the whole image on white, never cropped
    ADD COLUMN open_website BOOLEAN NOT NULL DEFAULT TRUE;   -- clicking the card opens the website, not the details popup

-- Until now a project with details opened the popup. Keep that for existing projects.
UPDATE portfolio_project SET open_website = (details IS NULL);

CREATE TABLE portfolio_project_image (
    id         UUID PRIMARY KEY,
    project_id UUID         NOT NULL REFERENCES portfolio_project (id) ON DELETE CASCADE,
    kind       VARCHAR(20)  NOT NULL CHECK (kind IN ('CARD', 'GALLERY')), -- CARD: posts shown on the card instead of the main image
    position   INTEGER      NOT NULL,
    src        VARCHAR(300) NOT NULL,
    caption    VARCHAR(300) NOT NULL
);
CREATE INDEX idx_portfolio_project_image ON portfolio_project_image (project_id, kind, position);

INSERT INTO portfolio_project
  (id, slug, sort_order, name, category, website_url, summary, details, technologies, image_src, show_whole, open_website, featured, created_at) VALUES
  ('7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e0001', 'sanket-arch', 0, 'Sanket Arch', 'Digital Marketing', 'https://www.instagram.com/sanket.arch/',
   'Instagram management for Sanket Arch: posts, reels and the account day to day.',
   'We manage Sanket Arch’s Instagram account end to end, planning and designing posts, creating reels and keeping the feed active.',
   'Instagram, Social Media Management, Post Design, Reels', 'assets/projects/sanket-arch-logo.webp', TRUE, TRUE, TRUE, now()),
  ('7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e0002', 'society-assets', 1, 'Society Assets', 'Mobile Applications', 'https://societyassets.in/',
   'Society management app for housing societies: maintenance, accounts, members and gate security.',
   'One app for the chairman, committee, members and security guards. Societies raise monthly maintenance bills, record cash and online payments, track income and expenses, and email PDF reports. Members pay dues, raise complaints, vote in AGMs and create guest passes, while guards manage visitors at the gate.',
   'React Native, Angular, Java, Spring Boot, Android App, PDF Reports', 'assets/projects/society-assets/cover.jpg', FALSE, TRUE, TRUE, now()),
  ('7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e0003', 'shootzone', 2, 'ShootZone Photography', 'Website Development', 'https://shootzone.in/',
   'Portfolio website for a wedding photography studio in Ahmedabad.',
   'An elegant, image-first website that shows ShootZone’s wedding work through galleries and couple stories, with an enquiry form and WhatsApp chat so couples can book their date.',
   'JavaScript (ES6+), JSX, styled-components, HTML5, Sanity, GROQ, Responsive Website', 'assets/projects/shootzone.jpg', FALSE, TRUE, TRUE, now());

INSERT INTO portfolio_project_image (id, project_id, kind, position, src, caption) VALUES
  ('7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e1001', '7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e0001', 'CARD', 0, 'assets/projects/sanket-arch/carousel-5.webp', 'Sanket Arch'),
  ('7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e1002', '7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e0001', 'CARD', 1, 'assets/projects/sanket-arch/post-1.webp', 'Sanket Arch'),
  ('7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e1003', '7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e0001', 'CARD', 2, 'assets/projects/sanket-arch/carousel-2.webp', 'Sanket Arch'),
  ('7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e1004', '7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e0002', 'GALLERY', 0, 'assets/projects/society-assets/chairman-dashboard.jpg', 'Chairman dashboard with collections, dues and balances'),
  ('7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e1005', '7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e0002', 'GALLERY', 1, 'assets/projects/society-assets/monthly-bills.jpg', 'Monthly maintenance bills, paid and unpaid'),
  ('7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e1006', '7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e0002', 'GALLERY', 2, 'assets/projects/society-assets/income-expenses.jpg', 'Income and expenses with cash and online entries'),
  ('7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e1007', '7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e0002', 'GALLERY', 3, 'assets/projects/society-assets/member-pay.jpg', 'Member home: pay maintenance and read notices'),
  ('7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e1008', '7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e0002', 'GALLERY', 4, 'assets/projects/society-assets/agm-voting.jpg', 'AGM quorum and resolution voting'),
  ('7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e1009', '7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e0002', 'GALLERY', 5, 'assets/projects/society-assets/committee-tasks.jpg', 'Committee tasks'),
  ('7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e1010', '7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e0002', 'GALLERY', 6, 'assets/projects/society-assets/guest-pass.jpg', 'One-time guest pass code'),
  ('7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e1011', '7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e0002', 'GALLERY', 7, 'assets/projects/society-assets/gate-dashboard.jpg', 'Security guard gate dashboard'),
  ('7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e1012', '7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e0002', 'GALLERY', 8, 'assets/projects/society-assets/sos.jpg', 'SOS alert to security and office'),
  ('7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e1013', '7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e0002', 'GALLERY', 9, 'assets/projects/society-assets/create-society.jpg', 'Create a society in a few steps'),
  ('7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e1014', '7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e0002', 'GALLERY', 10, 'assets/projects/society-assets/chairman-menu.jpg', 'Chairman menu: accounts, services, reports and contracts'),
  ('7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e1015', '7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e0002', 'GALLERY', 11, 'assets/projects/society-assets/pay-maintenance.jpg', 'Member pays maintenance by UPI or bank transfer'),
  ('7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e1016', '7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e0002', 'GALLERY', 12, 'assets/projects/society-assets/reports.jpg', 'Reports for collections and dues'),
  ('7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e1017', '7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e0002', 'GALLERY', 13, 'assets/projects/society-assets/complaint-detail.jpg', 'Complaint details and status'),
  ('7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e1018', '7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e0002', 'GALLERY', 14, 'assets/projects/society-assets/agm-result.jpg', 'AGM resolution result'),
  ('7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e1019', '7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e0002', 'GALLERY', 15, 'assets/projects/society-assets/asset-register.jpg', 'Society asset register'),
  ('7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e1020', '7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e0002', 'GALLERY', 16, 'assets/projects/society-assets/family-members.jpg', 'Family members and household'),
  ('7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e1021', '7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e0002', 'GALLERY', 17, 'assets/projects/society-assets/guest-form.jpg', 'Create a guest pass'),
  ('7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e1022', '7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e0002', 'GALLERY', 18, 'assets/projects/society-assets/guard-new-visitor.jpg', 'Guard registers a new visitor'),
  ('7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e1023', '7b2e7d5f-4a3c-4d2b-8b62-6b1d2f8e0002', 'GALLERY', 19, 'assets/projects/society-assets/blacklist-warning.jpg', 'Blacklist warning at the gate');
