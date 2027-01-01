package in.thecreatestudio.backend.portfolio;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/** A project shown on the Our Work page (see V6__portfolio_projects.sql and V7__portfolio_builtin_projects.sql). */
@Entity
@Table(name = "portfolio_project")
class PortfolioProject {

    @Id private UUID id;
    @Column(nullable = false) private String name;
    /** One or more, comma separated. */
    @Column(nullable = false) private String category;
    @Column(name = "website_url") private String websiteUrl;
    @Column(nullable = false) private String summary;
    private String details;
    private String technologies;
    @Column(name = "image_src") private String imageSrc;
    @Column(nullable = false) private boolean featured;
    private String slug;
    @Column(name = "sort_order", nullable = false) private int sortOrder = 100;
    @Column(name = "show_whole", nullable = false) private boolean showWhole;
    @Column(name = "open_website", nullable = false) private boolean openWebsite = true;
    @OneToMany(mappedBy = "project", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("position ASC")
    private List<ProjectImage> images = new ArrayList<>();
    @Column(name = "created_at", nullable = false) private Instant createdAt;

    protected PortfolioProject() {}

    static PortfolioProject create() {
        PortfolioProject p = new PortfolioProject();
        p.id = UUID.randomUUID();
        p.createdAt = Instant.now();
        return p;
    }

    void update(String name, String category, String websiteUrl, String summary, String details, String technologies,
                boolean featured, boolean showWhole, boolean openWebsite) {
        this.name = name;
        this.category = category;
        this.websiteUrl = websiteUrl;
        this.summary = summary;
        this.details = details;
        this.technologies = technologies;
        this.featured = featured;
        this.showWhole = showWhole;
        this.openWebsite = openWebsite;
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
    String getSlug() { return slug; }
    boolean isShowWhole() { return showWhole; }
    boolean isOpenWebsite() { return openWebsite; }
    List<ProjectImage> getImages() { return images; }

    /** CARD: posts shown on the card instead of the main image. GALLERY: screenshots in the details popup. */
    enum ImageKind { CARD, GALLERY }

    @Entity(name = "PortfolioProjectImage")
    @Table(name = "portfolio_project_image")
    static class ProjectImage {
        @Id private UUID id;
        @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "project_id") private PortfolioProject project;
        @Enumerated(EnumType.STRING) @Column(nullable = false) private ImageKind kind;
        @Column(nullable = false) private int position;
        @Column(nullable = false) private String src;
        @Column(nullable = false) private String caption;

        protected ProjectImage() {}

        UUID getId() { return id; }
        ImageKind getKind() { return kind; }
        String getSrc() { return src; }
        String getCaption() { return caption; }
    }
}
