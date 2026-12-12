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

/** JPA entities for the admin-managed portfolio (see V3__portfolio.sql). */
final class PortfolioEntities {

    private PortfolioEntities() {}

    enum Kind { POST, CAROUSEL, DESIGN }

    @Entity(name = "PortfolioClient")
    @Table(name = "portfolio_client")
    static class Client {
        @Id private UUID id;
        @Column(nullable = false) private String name;
        private String handle;
        @Column(name = "instagram_url") private String instagramUrl;
        @Column(name = "logo_src") private String logoSrc;
        @Column(name = "sort_order", nullable = false) private int sortOrder;
        @Column(name = "created_at", nullable = false) private Instant createdAt;

        protected Client() {}

        Client(String name, String handle, String instagramUrl, int sortOrder) {
            this.id = UUID.randomUUID();
            this.createdAt = Instant.now();
            this.sortOrder = sortOrder;
            update(name, handle, instagramUrl);
        }

        void update(String name, String handle, String instagramUrl) {
            this.name = name;
            this.handle = handle;
            this.instagramUrl = instagramUrl;
        }

        UUID getId() { return id; }
        String getName() { return name; }
        String getHandle() { return handle; }
        String getInstagramUrl() { return instagramUrl; }
        String getLogoSrc() { return logoSrc; }
        void setLogoSrc(String logoSrc) { this.logoSrc = logoSrc; }
        int getSortOrder() { return sortOrder; }
    }

    @Entity(name = "PortfolioItem")
    @Table(name = "portfolio_item")
    static class Item {
        @Id private UUID id;
        @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "client_id") private Client client;
        @Enumerated(EnumType.STRING) @Column(nullable = false) private Kind kind;
        @Column(nullable = false) private String title;
        @Column(name = "design_client") private String designClient;
        @Column(name = "design_type") private String designType;
        @Column(name = "show_whole", nullable = false) private boolean showWhole;
        @Column(nullable = false) private boolean wide;
        @Column(name = "created_at", nullable = false) private Instant createdAt;
        @OneToMany(mappedBy = "item", cascade = CascadeType.ALL, orphanRemoval = true)
        @OrderBy("position ASC")
        private List<Image> images = new ArrayList<>();

        protected Item() {}

        Item(Client client, Kind kind, String title, String designClient, String designType, boolean showWhole, boolean wide) {
            this.id = UUID.randomUUID();
            this.createdAt = Instant.now();
            this.client = client;
            this.kind = kind;
            this.title = title;
            this.designClient = designClient;
            this.designType = designType;
            this.showWhole = showWhole;
            this.wide = wide;
        }

        UUID getId() { return id; }
        Client getClient() { return client; }
        Kind getKind() { return kind; }
        String getTitle() { return title; }
        String getDesignClient() { return designClient; }
        String getDesignType() { return designType; }
        boolean isShowWhole() { return showWhole; }
        boolean isWide() { return wide; }
        Instant getCreatedAt() { return createdAt; }
        List<Image> getImages() { return images; }
    }

    @Entity(name = "PortfolioImage")
    @Table(name = "portfolio_image")
    static class Image {
        @Id private UUID id;
        @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "item_id") private Item item;
        @Column(nullable = false) private int position;
        @Column(nullable = false) private String src;
        @Column(nullable = false) private String caption;
        @Column(name = "created_at", nullable = false) private Instant createdAt;

        protected Image() {}

        Image(Item item, int position, String src, String caption) {
            this.id = UUID.randomUUID();
            this.createdAt = Instant.now();
            this.item = item;
            this.position = position;
            this.src = src;
            this.caption = caption;
        }

        UUID getId() { return id; }
        Item getItem() { return item; }
        int getPosition() { return position; }
        void setPosition(int position) { this.position = position; }
        String getSrc() { return src; }
        String getCaption() { return caption; }
    }
}
