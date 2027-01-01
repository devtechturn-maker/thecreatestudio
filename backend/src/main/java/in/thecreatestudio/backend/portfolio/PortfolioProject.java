package in.thecreatestudio.backend.portfolio;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

/** A website or app shown on the Our Work page (see V6__portfolio_projects.sql). */
@Entity
@Table(name = "portfolio_project")
class PortfolioProject {

    @Id private UUID id;
    @Column(nullable = false) private String name;
    @Column(nullable = false) private String category;
    @Column(name = "website_url") private String websiteUrl;
    @Column(nullable = false) private String summary;
    private String details;
    private String technologies;
    @Column(name = "image_src") private String imageSrc;
    @Column(nullable = false) private boolean featured;
    @Column(name = "created_at", nullable = false) private Instant createdAt;

    protected PortfolioProject() {}

    static PortfolioProject create() {
        PortfolioProject p = new PortfolioProject();
        p.id = UUID.randomUUID();
        p.createdAt = Instant.now();
        return p;
    }

    void update(String name, String category, String websiteUrl, String summary, String details, String technologies, boolean featured) {
        this.name = name;
        this.category = category;
        this.websiteUrl = websiteUrl;
        this.summary = summary;
        this.details = details;
        this.technologies = technologies;
        this.featured = featured;
    }

    UUID getId() { return id; }
    String getName() { return name; }
    String getCategory() { return category; }
    String getWebsiteUrl() { return websiteUrl; }
    String getSummary() { return summary; }
    String getDetails() { return details; }
    String getTechnologies() { return technologies; }
    String getImageSrc() { return imageSrc; }
    void setImageSrc(String imageSrc) { this.imageSrc = imageSrc; }
    boolean isFeatured() { return featured; }
}
