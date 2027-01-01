-- Websites and apps added from the admin panel, shown on the website's Our Work page.
CREATE TABLE portfolio_project (
    id           UUID PRIMARY KEY,
    name         VARCHAR(120) NOT NULL,
    category     VARCHAR(40)  NOT NULL,
    website_url  VARCHAR(300),
    summary      VARCHAR(200) NOT NULL,
    details      VARCHAR(2000),
    technologies VARCHAR(300),                        -- comma separated
    image_src    VARCHAR(300),                        -- 'upload:<file name>'; hidden from visitors until set
    featured     BOOLEAN      NOT NULL DEFAULT FALSE, -- also shown on the home page
    created_at   TIMESTAMPTZ  NOT NULL
);
