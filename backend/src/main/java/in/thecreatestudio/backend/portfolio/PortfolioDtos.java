package in.thecreatestudio.backend.portfolio;

import in.thecreatestudio.backend.portfolio.PortfolioEntities.Client;
import in.thecreatestudio.backend.portfolio.PortfolioEntities.Image;
import in.thecreatestudio.backend.portfolio.PortfolioEntities.Item;
import in.thecreatestudio.backend.portfolio.PortfolioEntities.Kind;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

final class PortfolioDtos {

    private PortfolioDtos() {}

    record ClientRequest(
            @NotBlank(message = "Enter the client name") @Size(max = 120) String name,
            @Size(max = 120) String handle,
            @Size(max = 300) @Pattern(regexp = "^$|^https://\\S+$", message = "Instagram link must start with https://") String instagramUrl) {}

    record ItemRequest(
            @NotNull(message = "Choose post, carousel or design") Kind kind,
            UUID clientId,
            @NotBlank(message = "Enter a title or caption") @Size(max = 200) String title,
            @Size(max = 120) String designClient,
            @Size(max = 120) String designType,
            Boolean showWhole, // optional: missing means false
            Boolean wide) {}

    record ImageView(UUID id, String src, String caption) {
        static ImageView of(Image i) {
            return new ImageView(i.getId(), MediaStorage.publicUrl(i.getSrc()), i.getCaption());
        }
    }

    record ItemView(UUID id, Kind kind, String title, String designClient, String designType, boolean showWhole, boolean wide, List<ImageView> images) {
        static ItemView of(Item i) {
            return new ItemView(i.getId(), i.getKind(), i.getTitle(), i.getDesignClient(), i.getDesignType(), i.isShowWhole(), i.isWide(),
                    i.getImages().stream().map(ImageView::of).toList());
        }
    }

    record ClientView(UUID id, String name, String handle, String instagramUrl, String logo, List<ItemView> posts, List<ItemView> carousels) {
        static ClientView of(Client c, List<ItemView> posts, List<ItemView> carousels) {
            return new ClientView(c.getId(), c.getName(), c.getHandle(), c.getInstagramUrl(), MediaStorage.publicUrl(c.getLogoSrc()), posts, carousels);
        }
    }

    record ProjectRequest(
            @NotBlank(message = "Enter the project name") @Size(max = 120) String name,
            @NotEmpty(message = "Choose at least one type")
            List<@NotNull @Pattern(regexp = "^(Digital Marketing|Social Media Creatives|Branding|Website Development|Mobile Applications|UI/UX Design)$", message = "Choose a type from the list") String> categories,
            @Size(max = 300) @Pattern(regexp = "^$|^https?://\\S+$", message = "Website link must start with https://") String websiteUrl,
            @NotBlank(message = "Enter a short description") @Size(max = 200) String summary,
            @Size(max = 2000) String details,
            @Size(max = 300) String technologies,
            Boolean featured,    // optional: missing means false
            Boolean showWhole,   // optional: missing means false
            Boolean openWebsite) {} // optional: missing means true

    record ProjectView(UUID id, String slug, String name, List<String> categories, String websiteUrl, String summary, String details,
                       List<String> technologies, String image, boolean featured, boolean showWhole, boolean openWebsite,
                       List<String> cardImages, List<ImageView> gallery) {
        static ProjectView of(PortfolioProject p) {
            return new ProjectView(p.getId(), p.getSlug() == null ? p.getId().toString() : p.getSlug(), p.getName(), list(p.getCategory()), p.getWebsiteUrl(), p.getSummary(), p.getDetails(),
                    list(p.getTechnologies()), MediaStorage.publicUrl(p.getImageSrc()), p.isFeatured(), p.isShowWhole(), p.isOpenWebsite(),
                    images(p, PortfolioProject.ImageKind.CARD).stream().map(ImageView::src).toList(),
                    images(p, PortfolioProject.ImageKind.GALLERY));
        }

        private static List<String> list(String commaSeparated) {
            return commaSeparated == null ? List.of()
                    : Arrays.stream(commaSeparated.split(",")).map(String::trim).filter(t -> !t.isEmpty()).distinct().toList();
        }

        private static List<ImageView> images(PortfolioProject p, PortfolioProject.ImageKind kind) {
            return p.getImages().stream().filter(i -> i.getKind() == kind)
                    .map(i -> new ImageView(i.getId(), MediaStorage.publicUrl(i.getSrc()), i.getCaption())).toList();
        }
    }

    record PortfolioView(List<ClientView> clients, List<ItemView> designs) {}
}
