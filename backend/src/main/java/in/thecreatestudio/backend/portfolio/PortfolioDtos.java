package in.thecreatestudio.backend.portfolio;

import in.thecreatestudio.backend.portfolio.PortfolioEntities.Client;
import in.thecreatestudio.backend.portfolio.PortfolioEntities.Image;
import in.thecreatestudio.backend.portfolio.PortfolioEntities.Item;
import in.thecreatestudio.backend.portfolio.PortfolioEntities.Kind;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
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

    record PortfolioView(List<ClientView> clients, List<ItemView> designs) {}
}
