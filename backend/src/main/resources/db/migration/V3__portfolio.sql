-- Portfolio content managed from the admin panel: clients with posts and carousels, plus one-time designs.
-- Images are either uploaded files (src = 'upload:<file name>') or images shipped with the website
-- (src = 'assets/...'), which is how the existing content below is carried over.

CREATE TABLE portfolio_client (
    id            UUID PRIMARY KEY,
    name          VARCHAR(120) NOT NULL,
    handle        VARCHAR(120),
    instagram_url VARCHAR(300),
    logo_src      VARCHAR(300),
    sort_order    INTEGER      NOT NULL DEFAULT 0,
    created_at    TIMESTAMPTZ  NOT NULL
);

CREATE TABLE portfolio_item (
    id            UUID PRIMARY KEY,
    client_id     UUID         REFERENCES portfolio_client (id) ON DELETE CASCADE,
    kind          VARCHAR(20)  NOT NULL CHECK (kind IN ('POST', 'CAROUSEL', 'DESIGN')),
    title         VARCHAR(200) NOT NULL,
    design_client VARCHAR(120),
    design_type   VARCHAR(120),
    show_whole    BOOLEAN      NOT NULL DEFAULT FALSE, -- logos: show the whole image on white, never cropped
    wide          BOOLEAN      NOT NULL DEFAULT FALSE, -- banners: span the full row
    created_at    TIMESTAMPTZ  NOT NULL,
    -- Posts and carousels belong to a client; designs stand alone.
    CHECK ((kind = 'DESIGN') = (client_id IS NULL))
);
CREATE INDEX idx_portfolio_item_client ON portfolio_item (client_id);

CREATE TABLE portfolio_image (
    id         UUID PRIMARY KEY,
    item_id    UUID         NOT NULL REFERENCES portfolio_item (id) ON DELETE CASCADE,
    position   INTEGER      NOT NULL,
    src        VARCHAR(300) NOT NULL,
    caption    VARCHAR(300) NOT NULL,
    created_at TIMESTAMPTZ  NOT NULL
);
CREATE INDEX idx_portfolio_image_item ON portfolio_image (item_id, position);

-- ---------------------------------------------------------------------------------------------
-- Existing content (previously hard-coded in the website) so nothing disappears.
-- ---------------------------------------------------------------------------------------------
INSERT INTO portfolio_client (id, name, handle, instagram_url, logo_src, sort_order, created_at) VALUES
  ('6a1d6c4e-3f2b-4c1a-9a51-5a0c1e7d0001', 'Sanket Arch', '@sanket.arch', 'https://www.instagram.com/sanket.arch/',
   'assets/projects/sanket-arch-logo.webp', 0, now());

INSERT INTO portfolio_item (id, client_id, kind, title, created_at) VALUES
  ('6a1d6c4e-3f2b-4c1a-9a51-5a0c1e7d0101', '6a1d6c4e-3f2b-4c1a-9a51-5a0c1e7d0001', 'POST',
   'Concept to reality: sketch to finished living room', now() - interval '2 minutes'),
  ('6a1d6c4e-3f2b-4c1a-9a51-5a0c1e7d0102', '6a1d6c4e-3f2b-4c1a-9a51-5a0c1e7d0001', 'CAROUSEL',
   'Room series', now() - interval '1 minute');

INSERT INTO portfolio_image (id, item_id, position, src, caption, created_at) VALUES
  ('6a1d6c4e-3f2b-4c1a-9a51-5a0c1e7d1001', '6a1d6c4e-3f2b-4c1a-9a51-5a0c1e7d0101', 0, 'assets/projects/sanket-arch/post-1.webp', 'Concept to reality: sketch to finished living room', now()),
  ('6a1d6c4e-3f2b-4c1a-9a51-5a0c1e7d1002', '6a1d6c4e-3f2b-4c1a-9a51-5a0c1e7d0102', 0, 'assets/projects/sanket-arch/carousel-1.webp', 'शयनZONE: bedroom', now()),
  ('6a1d6c4e-3f2b-4c1a-9a51-5a0c1e7d1003', '6a1d6c4e-3f2b-4c1a-9a51-5a0c1e7d0102', 1, 'assets/projects/sanket-arch/carousel-2.webp', 'KITCHENगृह: kitchen', now()),
  ('6a1d6c4e-3f2b-4c1a-9a51-5a0c1e7d1004', '6a1d6c4e-3f2b-4c1a-9a51-5a0c1e7d0102', 2, 'assets/projects/sanket-arch/carousel-3.webp', 'नूरROOM: bedroom and dressing area', now()),
  ('6a1d6c4e-3f2b-4c1a-9a51-5a0c1e7d1005', '6a1d6c4e-3f2b-4c1a-9a51-5a0c1e7d0102', 3, 'assets/projects/sanket-arch/carousel-4.webp', 'FOOD परिसर: dining area', now()),
  ('6a1d6c4e-3f2b-4c1a-9a51-5a0c1e7d1006', '6a1d6c4e-3f2b-4c1a-9a51-5a0c1e7d0102', 4, 'assets/projects/sanket-arch/carousel-5.webp', 'बैठकROOM: living room', now());

INSERT INTO portfolio_item (id, client_id, kind, title, design_client, design_type, show_whole, wide, created_at) VALUES
  ('6a1d6c4e-3f2b-4c1a-9a51-5a0c1e7d0201', NULL, 'DESIGN', 'Shyamal: “Coming soon” launch poster', 'Shyamal', 'Launch poster', FALSE, FALSE, now() - interval '3 minutes'),
  ('6a1d6c4e-3f2b-4c1a-9a51-5a0c1e7d0202', NULL, 'DESIGN', 'ARS: logo for a clothing brand', 'ARS', 'Logo design', TRUE, FALSE, now() - interval '2 minutes'),
  ('6a1d6c4e-3f2b-4c1a-9a51-5a0c1e7d0203', NULL, 'DESIGN', 'Chaitrak: brand banner', 'Chaitrak', 'Brand banner', FALSE, TRUE, now() - interval '1 minute');

INSERT INTO portfolio_image (id, item_id, position, src, caption, created_at) VALUES
  ('6a1d6c4e-3f2b-4c1a-9a51-5a0c1e7d2001', '6a1d6c4e-3f2b-4c1a-9a51-5a0c1e7d0201', 0, 'assets/projects/designs/shyamal-coming-soon.webp', 'Shyamal: “Coming soon” launch poster', now()),
  ('6a1d6c4e-3f2b-4c1a-9a51-5a0c1e7d2002', '6a1d6c4e-3f2b-4c1a-9a51-5a0c1e7d0202', 0, 'assets/projects/designs/ars-logo.webp', 'ARS: logo for a clothing brand', now()),
  ('6a1d6c4e-3f2b-4c1a-9a51-5a0c1e7d2003', '6a1d6c4e-3f2b-4c1a-9a51-5a0c1e7d0203', 0, 'assets/projects/designs/chaitrak-banner.webp', 'Chaitrak: brand banner', now());
