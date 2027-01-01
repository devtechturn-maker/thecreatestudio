-- A project can have several categories (comma separated), e.g. a website and app we also market.
ALTER TABLE portfolio_project ALTER COLUMN category TYPE VARCHAR(200);

UPDATE portfolio_project SET category = 'Website Development,Mobile Applications,Digital Marketing' WHERE slug = 'society-assets';
